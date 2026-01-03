"""OpenAI LLM Provider implementation."""

import json
import os
import time
from openai import OpenAI
from src.llm_providers.base import LLMProvider
from src.models import Persona, Question, LLMResponse
from src.exceptions import LLMClientError


class OpenAIProvider(LLMProvider):
    """OpenAI API provider for GPT models."""
    
    def __init__(self, model: str = "gpt-3.5-turbo", temperature: float = 0.7, **kwargs):
        """Initialize OpenAI provider.
        
        Args:
            model: OpenAI model name (gpt-3.5-turbo, gpt-4, etc.)
            temperature: Response randomness (0.0 to 2.0)
            **kwargs: Additional configuration
        """
        super().__init__(model, temperature, **kwargs)
        
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise LLMClientError("OPENAI_API_KEY not found in environment")
        
        self.client = OpenAI(api_key=api_key)
    
    def ask_question(self, persona: Persona, question: Question) -> LLMResponse:
        """Ask a persona a survey question using OpenAI API.
        
        Args:
            persona: The persona answering
            question: The question to ask
        
        Returns:
            LLMResponse with choice_id and reasoning
        
        Raises:
            LLMClientError: If the API call fails
        """
        # Build the messages
        system_message = f"""{persona.system_prompt} You are participating in a survey. Answer authentically according to your persona."""
        
        # Format options
        options_text = "\n".join(f"{key}: {value}" for key, value in question.options.items())
        user_message = f"""Question: {question.text}

Options:
{options_text}

Respond in JSON format:
{{"choice_id": "A", "reasoning": "Your explanation"}}"""
        
        # Check if model supports json_object response format
        supports_json_mode = any(
            model_name in self.model 
            for model_name in ["gpt-3.5-turbo", "gpt-4-turbo", "gpt-4o"]
        )
        
        # Call the API with retry logic
        for attempt in range(3):
            try:
                # Build request kwargs
                api_kwargs = {
                    "model": self.model,
                    "messages": [
                        {"role": "system", "content": system_message},
                        {"role": "user", "content": user_message},
                    ],
                    "temperature": self.temperature + persona.temperature_offset + (0.1 * attempt),
                }
                
                # Only add json_object for models that support it
                if supports_json_mode:
                    api_kwargs["response_format"] = {"type": "json_object"}
                
                response = self.client.chat.completions.create(**api_kwargs)
                
                # Parse the response
                if not response.choices:
                    raise LLMClientError("Empty response from API")
                
                content = response.choices[0].message.content
                if content is None:
                    raise LLMClientError("Null content in response")
                
                try:
                    data = json.loads(content)
                except json.JSONDecodeError as e:
                    raise LLMClientError(f"Invalid JSON response: {e}") from e
                
                # Validate required fields
                choice_id = data.get("choice_id")
                if choice_id is None:
                    raise LLMClientError("Missing choice_id in response")
                
                if choice_id not in question.options:
                    if attempt == 2:
                        raise LLMClientError(f"Invalid choice_id '{choice_id}'")
                    time.sleep(0.5)
                    continue
                
                reasoning = data.get("reasoning", "")
                return LLMResponse(choice_id=choice_id, reasoning=reasoning)
            
            except LLMClientError:
                raise
            except Exception as e:
                if attempt == 2:
                    raise LLMClientError(f"API call failed: {e}") from e
                time.sleep(0.5)
        
        raise LLMClientError("Exhausted retries without returning")
    
    def validate_connection(self) -> bool:
        """Verify OpenAI API connection.
        
        Returns:
            True if API key is valid and connection works
        """
        try:
            # Try a simple API call to verify connection
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": "test"}],
                max_tokens=1,
            )
            return response is not None
        except Exception:
            return False
