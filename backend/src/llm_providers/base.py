"""Abstract base class for LLM providers."""

from abc import ABC, abstractmethod
from typing import List, Dict, Optional
from src.models import Persona, Question, LLMResponse


class LLMProvider(ABC):
    """Abstract base class for LLM providers (OpenAI, Ollama, etc.)"""
    
    def __init__(self, model: str, temperature: float = 0.7, **kwargs):
        """Initialize the LLM provider.
        
        Args:
            model: Model name/identifier
            temperature: Response randomness (0.0 to 2.0)
            **kwargs: Provider-specific configuration
        """
        self.model = model
        self.temperature = temperature
        self.config = kwargs
    
    @abstractmethod
    def ask_question(self, persona: Persona, question: Question) -> LLMResponse:
        """Ask a persona a survey question.
        
        Args:
            persona: The persona answering
            question: The question to ask
        
        Returns:
            LLMResponse with choice_id and reasoning
        
        Raises:
            LLMClientError: If the API call fails
        """
        pass
    
    @abstractmethod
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
            service_context: Description/context about the service being evaluated
            response_length: Desired response length ("auto", "short", "medium", "long")
            conversation_history: List of previous messages [{"role": "user"|"assistant", "content": "..."}]

        Returns:
            Natural language response as string

        Raises:
            LLMClientError: If the API call fails
        """
        pass
    
    @abstractmethod
    def validate_connection(self) -> bool:
        """Verify the provider is available and connected.

        Returns:
            True if provider is available, False otherwise
        """
        pass

    # ========================================================================
    # MULTIMODAL METHODS (Phase 10: Voice & File Attachments)
    # ========================================================================

    @abstractmethod
    def transcribe_audio(self, audio_path: str, language: Optional[str] = None) -> Dict[str, any]:
        """Transcribe audio to text using speech recognition.

        Args:
            audio_path: Path to audio file (supported: mp3, wav, m4a, webm)
            language: Optional language code (e.g., 'en', 'de') for better accuracy

        Returns:
            Dictionary with:
                - text: Transcribed text
                - language: Detected or specified language
                - duration_seconds: Audio duration

        Raises:
            LLMClientError: If transcription fails or provider doesn't support audio

        Note:
            Not all providers support audio transcription.
            OpenAI uses Whisper, Ollama does not support this feature.
        """
        pass

    @abstractmethod
    def text_to_speech(self, text: str, voice: str = "alloy", speed: float = 1.0) -> Dict[str, any]:
        """Convert text to speech audio.

        Args:
            text: Text to convert (max 4096 characters)
            voice: Voice identifier (e.g., 'alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer')
            speed: Playback speed (0.25 to 4.0)

        Returns:
            Dictionary with:
                - audio_url: Base64-encoded audio data URL (MP3 format)
                - duration_seconds: Estimated audio duration

        Raises:
            LLMClientError: If TTS fails or provider doesn't support audio

        Note:
            Not all providers support text-to-speech.
            OpenAI supports TTS, Ollama does not.
        """
        pass

    @abstractmethod
    def analyze_image(self, image_data: str, prompt: str, persona: Persona) -> str:
        """Analyze an image with vision capabilities.

        Args:
            image_data: Base64-encoded image data
            prompt: Question or instruction about the image
            persona: Persona context for the analysis

        Returns:
            Natural language analysis/description of the image from persona's perspective

        Raises:
            LLMClientError: If image analysis fails or provider doesn't support vision

        Note:
            - OpenAI uses GPT-4V (GPT-4 with vision)
            - Ollama uses LLaVA (Large Language and Vision Assistant)
        """
        pass

    @abstractmethod
    def get_multimodal_feedback(
        self,
        persona: Persona,
        messages: List[Dict[str, any]]
    ) -> str:
        """Get feedback with support for multimodal content (text + images).

        Args:
            persona: The persona providing feedback
            messages: List of messages in OpenAI format, can include:
                - Text messages: {"role": "user", "content": "text"}
                - Multimodal messages: {"role": "user", "content": [
                    {"type": "text", "text": "..."},
                    {"type": "image_url", "image_url": {"url": "data:image/..."}}
                  ]}

        Returns:
            Natural language response from persona

        Raises:
            LLMClientError: If API call fails

        Note:
            This method handles messages with mixed text and image content.
            Falls back to text-only if provider doesn't support vision.
        """
        pass
