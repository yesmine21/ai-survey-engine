"""Abstract base class for LLM providers."""

from abc import ABC, abstractmethod
from typing import List, Dict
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
    def validate_connection(self) -> bool:
        """Verify the provider is available and connected.
        
        Returns:
            True if provider is available, False otherwise
        """
        pass
