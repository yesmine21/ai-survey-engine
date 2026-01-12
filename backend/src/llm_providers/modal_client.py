"""Modal provider for LLM interactions using Modal.com serverless functions."""

import os
import json
from typing import List, Dict, Optional
from src.llm_providers.base import LLMProvider
from src.models import Persona, Question, LLMResponse
from src.exceptions import LLMClientError


class ModalProvider(LLMProvider):
    """LLM provider using Modal.com serverless functions with sauerkraut model."""

    def __init__(self, model: str = "sauerkraut", temperature: float = 0.7, **kwargs):
        """Initialize Modal provider.

        Args:
            model: Model name (default: "sauerkraut")
            temperature: Response randomness (0.0 to 2.0)
            **kwargs: Additional configuration
        """
        super().__init__(model, temperature, **kwargs)

        # Import Modal and connect to deployed functions
        try:
            import modal

            # Get the Modal app/class reference
            # Assumes a Modal app with deployment name "sauerkraut-llm::Model"
            # Using Cls.from_name for Modal SDK v1.x
            self.remote_model = modal.Cls.from_name("sauerkraut-llm", "Model")

        except ImportError:
            raise LLMClientError(
                "Modal SDK not installed. Install with: pip install modal"
            )
        except Exception as e:
            raise LLMClientError(f"Failed to connect to Modal: {e}")

    def chat(self, messages: List[Dict[str, str]]) -> str:
        """Send chat messages to Modal sauerkraut model.

        Args:
            messages: List of chat messages [{"role": "user"|"assistant", "content": "..."}]

        Returns:
            Response text from the model

        Raises:
            LLMClientError: If Modal call fails
        """
        try:
            # Call the remote chat function
            response = self.remote_model.chat.remote(messages, temperature=self.temperature)
            return response
        except Exception as e:
            raise LLMClientError(f"Modal chat failed: {e}")

    def ask_question(self, persona: Persona, question: Question) -> LLMResponse:
        """Ask a persona a survey question.

        Args:
            persona: The persona answering
            question: The question to ask

        Returns:
            LLMResponse with choice_id and reasoning
        """
        try:
            # Build prompt for multiple choice question
            prompt = f"""You are {persona.name}.

{persona.system_prompt}

Question: {question.text}

Choices:
"""
            for choice in question.choices:
                prompt += f"- {choice.id}: {choice.text}\n"

            prompt += "\nRespond with ONLY a JSON object in this format:\n"
            prompt += '{"choice_id": "your_choice_id", "reasoning": "brief explanation"}'

            # Call Modal function
            messages = [{"role": "user", "content": prompt}]
            response_text = self.chat(messages)

            # Parse JSON response
            response_data = json.loads(response_text)

            return LLMResponse(
                choice_id=response_data["choice_id"],
                reasoning=response_data.get("reasoning", "")
            )

        except json.JSONDecodeError as e:
            raise LLMClientError(f"Failed to parse Modal response as JSON: {e}")
        except Exception as e:
            raise LLMClientError(f"Modal question failed: {e}")

    def get_service_feedback(
        self,
        persona: Persona,
        question: str,
        service_context: str,
        response_length: str = "auto",
        conversation_history: Optional[List[Dict[str, str]]] = None
    ) -> str:
        """Get natural language feedback from persona about a service.

        Args:
            persona: The persona providing feedback
            question: The question to ask
            service_context: Description/context about the service
            response_length: Desired response length
            conversation_history: Previous conversation messages

        Returns:
            Natural language response
        """
        # Length guidance
        length_guides = {
            "short": "Respond in 1-2 brief sentences only.",
            "medium": "IMPORTANT: Keep your response to EXACTLY 2-3 sentences maximum. Be extremely brief and direct. One key point only.",
            "long": "Provide a detailed response (4-6 sentences).",
            "auto": "Provide a concise response (2-4 sentences)."
        }
        length_guide = length_guides.get(response_length, length_guides["auto"])

        # Build system message
        system_message = f"""You are {persona.name}.

{persona.system_prompt}

You are being asked about a city service or digital product concept.

{length_guide}"""

        # Build user message
        user_message = f"""Service/Product Context:
{service_context}

Question: {question}

Please respond naturally as {persona.name} would, based on your background and perspective."""

        # Build messages array
        messages = [
            {"role": "system", "content": system_message},
        ]

        # Add conversation history if provided
        if conversation_history:
            messages.extend(conversation_history)

        # Add current question
        messages.append({"role": "user", "content": user_message})

        try:
            return self.chat(messages)
        except Exception as e:
            raise LLMClientError(f"Modal feedback failed: {e}")

    def validate_connection(self) -> bool:
        """Verify Modal connection is working.

        Returns:
            True if Modal is accessible
        """
        try:
            # Try a simple test call
            test_messages = [{"role": "user", "content": "Hello"}]
            response = self.chat(test_messages)
            return bool(response)
        except Exception:
            return False

    # ========================================================================
    # MULTIMODAL METHODS (Not yet implemented for Modal)
    # ========================================================================

    def transcribe_audio(self, audio_path: str, language: Optional[str] = None) -> Dict[str, any]:
        """Not implemented for Modal provider."""
        raise LLMClientError("Audio transcription not supported by Modal provider")

    def text_to_speech(self, text: str, voice: str = "alloy", speed: float = 1.0) -> Dict[str, any]:
        """Not implemented for Modal provider."""
        raise LLMClientError("Text-to-speech not supported by Modal provider")

    def analyze_image(self, image_data: str, prompt: str, persona: Persona) -> str:
        """Not implemented for Modal provider."""
        raise LLMClientError("Image analysis not supported by Modal provider")

    def get_multimodal_feedback(
        self,
        persona: Persona,
        messages: List[Dict[str, any]]
    ) -> str:
        """Not implemented for Modal provider - falls back to text only."""
        raise LLMClientError("Multimodal feedback not supported by Modal provider. Use text-only chat instead.")
