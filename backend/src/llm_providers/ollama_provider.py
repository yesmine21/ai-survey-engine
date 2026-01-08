"""Ollama (Local Llama) LLM Provider implementation."""

import json
import requests
from typing import Dict, List
from src.llm_providers.base import LLMProvider
from src.models import Persona, Question, LLMResponse
from src.exceptions import LLMClientError
from src.utils import PromptBuilder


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
    
    def get_service_feedback(
        self,
        persona: Persona,
        question: str,
        service_context: str,
        response_length: str = "auto",
        conversation_history: list = None
    ) -> str:
        """Get natural language feedback from persona about a question.

        Args:
            persona: The persona providing feedback
            question: The question to ask (freeform text)
            service_context: Description/context about the service being evaluated
            response_length: Desired response length ("auto", "short", "medium", "long")
            conversation_history: List of previous messages [{"role": "user"|"assistant", "content": "..."}]

        Returns:
            Natural language response as string

        Raises:
            LLMClientError: If the API call fails
        """
        # Determine response length guidance
        length_guide = ""

        if response_length == "auto":
            # Use persona's attention span
            if hasattr(persona, 'behavior') and persona.behavior.attention_span:
                if persona.behavior.attention_span == "Short":
                    length_guide = "Keep your response brief and to the point (1-2 sentences)."
                elif persona.behavior.attention_span == "Long":
                    length_guide = "Provide a thorough, detailed response (3-5 sentences)."
                else:
                    length_guide = "Provide a balanced response (2-3 sentences)."
            else:
                length_guide = "Respond naturally."
        elif response_length == "short":
            length_guide = "Keep your response brief and to the point (1-2 sentences)."
        elif response_length == "medium":
            length_guide = "Keep your response brief and focused (2-4 sentences). Share your main thoughts with one specific example if relevant. Be concise."
        elif response_length == "long":
            length_guide = "Provide a thorough, detailed response (3-5 sentences)."
        else:
            length_guide = "Respond naturally."

        # Build system message
        system_message = f"""{persona.system_prompt}

You are having a conversation about a service. You should respond as a real person would.

Service being discussed:
{service_context}

CONVERSATION GUIDELINES:
- Remember and refer back to what was discussed earlier in the conversation
- If someone asks a follow-up question, answer it in context of the ongoing discussion
- Be consistent with your previous statements and opinions
- React naturally to new information or clarifications provided
- If you asked a question earlier and it's now been answered, acknowledge that and provide your feedback

WHEN TO ASK FOR CLARIFICATION (only if truly needed):
- The service description is just a name with no explanation
- You genuinely cannot understand what the service does
- In these cases, ask 1-2 specific questions

WHEN TO GIVE FEEDBACK:
- Give your honest reaction based on your personality, values, and lifestyle
- Share what appeals to you and what concerns you
- Be realistic - only comment on what was actually described

Your personality traits: {', '.join(persona.personality.traits[:3]) if persona.personality.traits else 'authentic personality'}
Communication style: {persona.personality.communication_style or 'natural'}
{length_guide}"""

        # Build messages array for chat API
        messages = [{"role": "system", "content": system_message}]

        # Add conversation history if provided
        if conversation_history:
            for msg in conversation_history:
                messages.append({
                    "role": msg["role"],
                    "content": msg["content"]
                })

        # Add the current question
        messages.append({"role": "user", "content": question})

        # Call Ollama Chat API (supports conversation history)
        try:
            response = requests.post(
                f"{self.base_url}/api/chat",
                json={
                    "model": self.model,
                    "messages": messages,
                    "stream": False,
                    "options": {
                        "temperature": self.temperature + persona.temperature_offset,
                    }
                },
                timeout=300,  # 5 minutes for M2 MacBook
            )

            if response.status_code != 200:
                raise LLMClientError(f"Ollama API error: {response.status_code} - {response.text}")

            result = response.json()
            response_text = result.get("message", {}).get("content", "")

            if not response_text:
                raise LLMClientError("Empty response from Ollama")

            return response_text.strip()

        except requests.RequestException as e:
            raise LLMClientError(f"Ollama connection failed: {e}") from e
        except LLMClientError:
            raise
        except Exception as e:
            raise LLMClientError(f"Ollama API call failed: {e}") from e

    def chat(self, messages: List[Dict[str, str]]) -> str:
        """Simple chat completion method.

        Args:
            messages: List of message dicts with 'role' and 'content'

        Returns:
            Response text from the model

        Raises:
            LLMClientError: If API call fails
        """
        try:
            # Convert messages to a single prompt for Ollama
            prompt_parts = []
            for msg in messages:
                role = msg.get("role", "user")
                content = msg.get("content", "")
                if role == "system":
                    prompt_parts.append(f"System: {content}")
                elif role == "user":
                    prompt_parts.append(f"User: {content}")
                elif role == "assistant":
                    prompt_parts.append(f"Assistant: {content}")

            prompt = "\n\n".join(prompt_parts)

            response = requests.post(
                f"{self.base_url}/api/generate",
                json={
                    "model": self.model,
                    "prompt": prompt,
                    "stream": False,
                    "temperature": self.temperature,
                },
                timeout=300,
            )

            if response.status_code != 200:
                raise LLMClientError(f"Ollama API error: {response.status_code}")

            result = response.json()
            response_text = result.get("response", "")

            if not response_text:
                raise LLMClientError("Empty response from Ollama")

            return response_text.strip()

        except requests.RequestException as e:
            raise LLMClientError(f"Ollama connection failed: {e}")
        except Exception as e:
            raise LLMClientError(f"Chat API call failed: {str(e)}")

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

    # ========================================================================
    # MULTIMODAL METHODS (Phase 10: Voice & File Attachments)
    # ========================================================================

    def transcribe_audio(self, audio_path: str, language: str = None) -> Dict[str, any]:
        """Ollama does not support audio transcription.

        Raises:
            LLMClientError: Always - Ollama does not have Whisper equivalent
        """
        raise LLMClientError(
            "Audio transcription is not supported by Ollama. "
            "Please use OpenAI provider for Whisper transcription."
        )

    def text_to_speech(self, text: str, voice: str = "alloy", speed: float = 1.0) -> Dict[str, any]:
        """Ollama does not support text-to-speech.

        Raises:
            LLMClientError: Always - Ollama does not have TTS
        """
        raise LLMClientError(
            "Text-to-speech is not supported by Ollama. "
            "Please use OpenAI provider for TTS generation."
        )

    def analyze_image(self, image_data: str, prompt: str, persona: Persona) -> str:
        """Analyze an image using LLaVA vision model.

        Args:
            image_data: Base64-encoded image data
            prompt: Question or instruction about the image
            persona: Persona context for the analysis

        Returns:
            Natural language analysis from persona's perspective

        Raises:
            LLMClientError: If image analysis fails or LLaVA model not available

        Note:
            Requires LLaVA model to be installed in Ollama (e.g., 'llava', 'llava:7b')
        """
        try:
            # Build persona system prompt
            system_prompt = PromptBuilder.build_system_prompt(persona)
            full_prompt = f"{system_prompt}\n\nYou are analyzing an image shared by a user. {prompt}"

            # Call Ollama with LLaVA model
            # Note: Ollama expects base64 without the "data:image/jpeg;base64," prefix
            # If the image_data includes the prefix, strip it
            if image_data.startswith("data:image"):
                # Extract just the base64 part after the comma
                image_data = image_data.split(",", 1)[1]

            response = requests.post(
                f"{self.base_url}/api/generate",
                json={
                    "model": "llava",  # LLaVA vision model
                    "prompt": full_prompt,
                    "images": [image_data],  # Ollama accepts array of base64 images
                    "stream": False,
                    "options": {
                        "temperature": self.temperature + persona.temperature_offset,
                    }
                },
                timeout=300  # LLaVA can be slow on CPU
            )

            if response.status_code != 200:
                raise LLMClientError(f"Ollama vision API error: {response.status_code} - {response.text}")

            result = response.json()
            response_text = result.get("response", "")

            if not response_text:
                raise LLMClientError("Empty response from Ollama LLaVA model")

            return response_text.strip()

        except requests.RequestException as e:
            raise LLMClientError(f"Ollama connection failed: {e}")
        except LLMClientError:
            raise
        except Exception as e:
            raise LLMClientError(f"Image analysis with LLaVA failed: {e}")

    def get_multimodal_feedback(
        self,
        persona: Persona,
        messages: List[Dict[str, any]]
    ) -> str:
        """Get feedback with support for multimodal content (text + images).

        Args:
            persona: The persona providing feedback
            messages: List of messages (can include images)

        Returns:
            Natural language response from persona

        Raises:
            LLMClientError: If API call fails

        Note:
            For messages with images, uses LLaVA model.
            For text-only, uses configured model.
        """
        try:
            # Build persona system prompt
            system_prompt = PromptBuilder.build_system_prompt(persona)

            # Extract images and text from messages
            images = []
            text_parts = []

            for msg in messages:
                content = msg.get("content")

                # Handle content arrays (multimodal messages)
                if isinstance(content, list):
                    for item in content:
                        if item.get("type") == "text":
                            text_parts.append(item.get("text", ""))
                        elif item.get("type") == "image_url":
                            # Extract base64 image data
                            image_url = item.get("image_url", {}).get("url", "")
                            if image_url.startswith("data:image"):
                                # Strip the data URL prefix
                                image_base64 = image_url.split(",", 1)[1]
                                images.append(image_base64)
                # Handle simple text content
                elif isinstance(content, str):
                    text_parts.append(content)

            # Combine all text
            combined_text = " ".join(text_parts)
            full_prompt = f"{system_prompt}\n\n{combined_text}"

            # Use LLaVA if images present, otherwise use configured model
            model = "llava" if images else self.model

            # Build request
            request_data = {
                "model": model,
                "prompt": full_prompt,
                "stream": False,
                "options": {
                    "temperature": self.temperature + persona.temperature_offset,
                }
            }

            # Add images if present
            if images:
                request_data["images"] = images

            # Call Ollama
            response = requests.post(
                f"{self.base_url}/api/generate",
                json=request_data,
                timeout=300
            )

            if response.status_code != 200:
                raise LLMClientError(f"Ollama API error: {response.status_code} - {response.text}")

            result = response.json()
            response_text = result.get("response", "")

            if not response_text:
                raise LLMClientError("Empty response from Ollama")

            return response_text.strip()

        except requests.RequestException as e:
            raise LLMClientError(f"Ollama connection failed: {e}")
        except LLMClientError:
            raise
        except Exception as e:
            raise LLMClientError(f"Multimodal chat with Ollama failed: {e}")
