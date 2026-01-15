"""
LLM Provider Factory

This module provides a factory pattern for creating LLM provider instances.
Supports multiple AI providers with automatic configuration and validation.

Supported Providers:
- OpenAI: GPT-3.5, GPT-4, GPT-4o (requires OPENAI_API_KEY)
- Modal: Sauerkraut German LLM (requires Modal token and deployed server)
- Ollama: Local models (kept for backward compatibility, not used in UI)

Usage:
    provider = LLMProviderFactory.create("openai", model="gpt-4o")
    response = provider.get_service_feedback(persona, question, context)
"""

from typing import Optional
from src.llm_providers.base import LLMProvider
from src.llm_providers.openai_provider import OpenAIProvider
from src.llm_providers.ollama_provider import OllamaProvider
from src.exceptions import LLMClientError
from src.llm_providers.modal_client import ModalProvider


class LLMProviderFactory:
    """
    Factory for creating and managing LLM providers.

    Provides a unified interface for instantiating different LLM providers
    with consistent error handling and default configurations.
    """

    # Registry of available providers (maps provider name to class)
    _providers = {
        "openai": OpenAIProvider,
        "ollama": OllamaProvider,  # Not used in UI (removed from dropdown)
        "modal": ModalProvider,
    }
    
    @classmethod
    def create(cls, provider_name: str, model: Optional[str] = None, **kwargs) -> LLMProvider:
        """Create an LLM provider instance.
        
        Args:
            provider_name: Provider name ("openai" or "ollama")
            model: Model identifier (e.g., "gpt-3.5-turbo", "llama2:7b")
            **kwargs: Provider-specific configuration
        
        Returns:
            LLMProvider instance
        
        Raises:
            LLMClientError: If provider is not supported
        
        Example:
            >>> provider = LLMProviderFactory.create("openai", model="gpt-4")
            >>> provider = LLMProviderFactory.create("ollama", model="llama2:7b")
        """
        if provider_name not in cls._providers:
            supported = ", ".join(cls._providers.keys())
            raise LLMClientError(
                f"Unsupported provider: '{provider_name}'. Supported: {supported}"
            )
        
        provider_class = cls._providers[provider_name]
        
        # Set default model if not provided
        if model is None:
            if provider_name == "openai":
                model = "gpt-3.5-turbo"
            elif provider_name == "ollama":
                model = "llama2:7b"
            elif provider_name == "modal":  # <--- 3. DEFAULT MODEL LOGIC
                model = "sauerkraut"
        
        try:
            return provider_class(model=model, **kwargs)
        except Exception as e:
            raise LLMClientError(f"Failed to create {provider_name} provider: {e}") from e
    
    @classmethod
    def list_providers(cls) -> list[str]:
        """List available providers.
        
        Returns:
            List of provider names
        """
        return list(cls._providers.keys())
    
    @classmethod
    def is_provider_available(cls, provider_name: str, model: Optional[str] = None) -> bool:
        """Check if a provider is available and working.
        
        Args:
            provider_name: Provider name
            model: Model identifier
        
        Returns:
            True if provider is available, False otherwise
        """
        try:
            provider = cls.create(provider_name, model)
            return provider.validate_connection()
        except Exception:
            return False
