"""Custom exceptions for the AI Survey Engine."""

class SurveyEngineError(Exception):
	"""Base exception for the survey engine."""
	pass

class DataLoaderError(SurveyEngineError):
	"""Error loading or validating data files."""
	pass

class LLMClientError(SurveyEngineError):
	"""Error communicating with the LLM API."""
	pass
