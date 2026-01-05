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
