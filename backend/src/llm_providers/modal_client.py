# backend/src/llm_providers/modal_client.py
import json
import modal
from typing import List, Dict
from .base import LLMProvider
from src.models import LLMResponse, Persona, Question, StoredPersonaFeedback
from src.exceptions import LLMClientError


class ModalProvider(LLMProvider):
    def __init__(self, model="sauerkraut", **kwargs):
        self.model = model
        # FIXED: Use from_name instead of lookup
        self.remote_model = modal.Cls.from_name("sauerkraut-survey-engine", "ModelServer")()

    def ask_question(self, persona: Persona, question: Question) -> LLMResponse:
        full_prompt = (
            f"System: {persona.system_prompt}\n"
            f"Task: You are taking a survey. Answer the following question.\n"
            f"Question: {question.text}\n"
            f"Options: {json.dumps(question.options)}\n\n"
            "You must respond in valid JSON with 'choice_id' (the option key) and 'reasoning'."
        )

        try:
            # Call the GPU function
            response_json_str = self.remote_model.generate.remote(full_prompt)
            data = json.loads(response_json_str)

            return LLMResponse(
                choice_id=data["choice_id"],
                reasoning=data["reasoning"]
            )
        except Exception as e:
            raise LLMClientError(f"Modal generation failed: {e}")

    # --- REQUIRED STUBS ---
    def validate_connection(self) -> bool:
        return True  # Assumed true if deployment exists

    def chat(self, messages: List[Dict[str, str]]) -> str:
        """Simple chat completion for persona generation and other tasks.

        Args:
            messages: List of message dicts with 'role' and 'content'

        Returns:
            Response text from the model

        Raises:
            LLMClientError: If chat call fails
        """
        try:
            # Build a simple prompt from messages
            prompt_parts = []
            for msg in messages:
                role = msg.get('role', 'user')
                content = msg.get('content', '')
                if role == 'system':
                    prompt_parts.append(f"System: {content}")
                elif role == 'user':
                    prompt_parts.append(f"User: {content}")
                elif role == 'assistant':
                    prompt_parts.append(f"Assistant: {content}")

            full_prompt = "\n".join(prompt_parts)

            # Call the chat method on the server
            response_text = self.remote_model.chat.remote(full_prompt)
            return response_text
        except Exception as e:
            raise LLMClientError(f"Modal chat failed: {e}")

    def get_service_feedback(self, persona, question, service_context, response_length, conversation_history=None):
        """Handle 1:1 chat with a persona."""

        # 1. Build the Persona's Context
        system_msg = (
            f"System: {persona.system_prompt}\n"
            f"Context: You are evaluating the service '{service_context}'.\n"
            f"Constraint: Keep your response {response_length}."
        )

        # 2. Add History (if any)
        history_str = ""
        if conversation_history:
            for msg in conversation_history:
                # msg is a dict like {'role': 'user', 'content': '...'}
                role = "User" if msg['role'] == "user" else "Assistant"
                history_str += f"\n{role}: {msg['content']}"

        # 3. Combine into one prompt
        full_prompt = (
            f"{system_msg}\n"
            f"{history_str}\n"
            f"User: {question}\n"
            "Assistant:"
        )

        try:
            # 4. Call the NEW chat method on the server
            response_text = self.remote_model.chat.remote(full_prompt)
            return response_text
        except Exception as e:
            raise LLMClientError(f"Modal chat failed: {e}")

    def get_multimodal_feedback(self, persona: Persona, messages: List[Dict]) -> str:
        """Get feedback with support for multimodal content (text + documents).

        Args:
            persona: The persona providing feedback
            messages: List of messages (OpenAI format with content arrays)

        Returns:
            Natural language response from persona

        Raises:
            LLMClientError: If API call fails or images are provided (not supported)

        Note:
            Modal/Sauerkraut only supports text. Document text is supported,
            but images will raise an error.
        """
        try:
            from src.utils import PromptBuilder

            # Build persona system prompt
            system_prompt = PromptBuilder.build_system_prompt(persona)

            # Extract text from messages
            prompt_parts = [f"System: {system_prompt}"]

            for msg in messages:
                role = msg.get("role", "user")
                content = msg.get("content")

                # Handle content arrays (multimodal messages)
                if isinstance(content, list):
                    text_parts = []
                    has_images = False

                    for item in content:
                        if item.get("type") == "text":
                            text_parts.append(item.get("text", ""))
                        elif item.get("type") == "image_url":
                            has_images = True

                    # Modal/Sauerkraut doesn't support vision
                    if has_images:
                        raise LLMClientError(
                            "Image analysis is not supported by Modal/Sauerkraut. "
                            "Please use OpenAI provider for image analysis, or Ollama with LLaVA model."
                        )

                    # Combine text parts
                    combined_text = " ".join(text_parts)
                    if role == "user":
                        prompt_parts.append(f"User: {combined_text}")
                    elif role == "assistant":
                        prompt_parts.append(f"Assistant: {combined_text}")

                # Handle simple text content
                elif isinstance(content, str):
                    if role == "user":
                        prompt_parts.append(f"User: {content}")
                    elif role == "assistant":
                        prompt_parts.append(f"Assistant: {content}")

            # Add assistant prefix to get response
            prompt_parts.append("Assistant:")
            full_prompt = "\n".join(prompt_parts)

            # Call Modal chat endpoint
            response_text = self.remote_model.chat.remote(full_prompt)
            return response_text.strip()

        except LLMClientError:
            raise
        except Exception as e:
            raise LLMClientError(f"Modal multimodal chat failed: {e}")

    def analyze_image(self, image_data: str, prompt: str, persona: Persona) -> str:
        """Modal/Sauerkraut does not support image analysis.

        Raises:
            LLMClientError: Always - Modal doesn't have vision support
        """
        raise LLMClientError(
            "Image analysis is not supported by Modal/Sauerkraut. "
            "Please use OpenAI provider (GPT-4 Vision) or Ollama provider (LLaVA model) for image analysis."
        )

    def transcribe_audio(self, audio_path: str, language: str = None) -> Dict:
        """Modal does not support audio transcription.

        Raises:
            LLMClientError: Always - Modal doesn't have Whisper equivalent
        """
        raise LLMClientError(
            "Audio transcription is not supported by Modal. "
            "Please use OpenAI provider for Whisper transcription."
        )

    def text_to_speech(self, text: str, voice: str = "alloy", speed: float = 1.0) -> Dict:
        """Modal does not support text-to-speech.

        Raises:
            LLMClientError: Always - Modal doesn't have TTS
        """
        raise LLMClientError(
            "Text-to-speech is not supported by Modal. "
            "Please use OpenAI provider for TTS generation."
        )
