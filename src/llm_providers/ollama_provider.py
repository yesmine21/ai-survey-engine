"""Ollama (Local Llama) LLM Provider implementation."""

import json
import requests
from src.llm_providers.base import LLMProvider
from src.models import Persona, Question, LLMResponse
from src.exceptions import LLMClientError


class OllamaProvider(LLMProvider):
    """Local Ollama provider for running Llama models locally."""
    
    def __init__(
        self,
        model: str = "llama2:7b",
        temperature: float = 0.7,
        base_url: str = "http://localhost:11434",
        **kwargs
    ):
        """Initialize Ollama provider.
        
        Args:
            model: Ollama model name (llama2:7b, llama2:13b, etc.)
            temperature: Response randomness (0.0 to 2.0)
            base_url: Ollama server URL
            **kwargs: Additional configuration
        """
        super().__init__(model, temperature, **kwargs)
        self.base_url = base_url
    
    def ask_question(self, persona: Persona, question: Question) -> LLMResponse:
        """Ask a persona a survey question using Ollama API.
        
        Args:
            persona: The persona answering
            question: The question to ask
        
        Returns:
            LLMResponse with choice_id and reasoning
        
        Raises:
            LLMClientError: If the API call fails
        """
        # Build the prompt
        system_message = f"""{persona.system_prompt} You are participating in a survey. Answer authentically according to your persona."""
        
        # Format options
        options_text = "\n".join(f"{key}: {value}" for key, value in question.options.items())
        
        prompt = f"""{system_message}

Question: {question.text}

Options:
{options_text}

Respond in JSON format:
{{"choice_id": "A", "reasoning": "Your explanation"}}"""
        
        # Call Ollama API
        for attempt in range(3):
            try:
                response = requests.post(
                    f"{self.base_url}/api/generate",
                    json={
                        "model": self.model,
                        "prompt": prompt,
                        "stream": False,
                        "temperature": self.temperature + persona.temperature_offset + (0.1 * attempt),
                    },
                    timeout=300,  # 5 minutes for M2 MacBook (was 120)
                )
                
                if response.status_code != 200:
                    if attempt == 2:
                        raise LLMClientError(f"Ollama API error: {response.status_code} - {response.text}")
                    continue
                
                result = response.json()
                response_text = result.get("response", "")
                
                if not response_text:
                    if attempt == 2:
                        raise LLMClientError("Empty response from Ollama")
                    continue
                
                # Try to parse JSON from response
                try:
                    # Extract JSON from response (sometimes there's extra text)
                    json_start = response_text.find("{")
                    json_end = response_text.rfind("}") + 1
                    
                    if json_start >= 0 and json_end > json_start:
                        json_str = response_text[json_start:json_end]
                        data = json.loads(json_str)
                    else:
                        raise json.JSONDecodeError("No JSON found", response_text, 0)
                except json.JSONDecodeError as e:
                    if attempt == 2:
                        raise LLMClientError(f"Invalid JSON response from Ollama: {e}") from e
                    continue
                
                # Validate required fields
                choice_id = data.get("choice_id")
                if choice_id is None:
                    if attempt == 2:
                        raise LLMClientError("Missing choice_id in response")
                    continue
                
                if choice_id not in question.options:
                    if attempt == 2:
                        raise LLMClientError(f"Invalid choice_id '{choice_id}'")
                    continue
                
                reasoning = data.get("reasoning", "")
                return LLMResponse(choice_id=choice_id, reasoning=reasoning)
            
            except requests.RequestException as e:
                if attempt == 2:
                    raise LLMClientError(f"Ollama connection failed: {e}") from e
                continue
            except LLMClientError:
                raise
            except Exception as e:
                if attempt == 2:
                    raise LLMClientError(f"Ollama API call failed: {e}") from e
                continue
        
        raise LLMClientError("Exhausted retries without returning")
    
    def validate_connection(self) -> bool:
        """Verify Ollama server connection.
        
        Returns:
            True if Ollama server is accessible
        """
        try:
            response = requests.get(f"{self.base_url}/api/tags", timeout=5)
            return response.status_code == 200
        except Exception:
            return False
