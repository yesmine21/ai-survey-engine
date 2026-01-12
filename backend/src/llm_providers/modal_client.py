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

    def get_multimodal_feedback(self, *args, **kwargs):
        raise NotImplementedError("Multimodal feedback not implemented for Modal yet.")

    def analyze_image(self, *args, **kwargs):
        raise NotImplementedError("Image analysis not implemented for Modal yet.")

    def transcribe_audio(self, *args, **kwargs):
        raise NotImplementedError("Audio transcription not implemented for Modal yet.")

    def text_to_speech(self, *args, **kwargs):
        raise NotImplementedError("TTS not implemented for Modal yet.")
