"""Feedback summarizer for analyzing persona responses."""

import json
from datetime import datetime
from src.models import FeedbackSummary, StoredPersonaFeedback
from src.llm_providers.factory import LLMProviderFactory
from src.exceptions import LLMClientError


SUMMARY_SYSTEM_PROMPT = """You are an expert UX researcher and product analyst working for the Munich IT Department.
You are analyzing feedback from multiple citizen personas about a city digital service.

Your task is to synthesize the feedback into actionable insights.

Analyze the feedback and extract:
1. PAIN POINTS: Specific problems, frustrations, or barriers mentioned by the personas
2. POSITIVE FEEDBACK: Things the personas liked or appreciated about the service concept
3. IMPROVEMENT SUGGESTIONS: Concrete recommendations for making the service better
4. KEY THEMES: Common patterns or recurring topics across multiple responses

Rules:
- Be specific and actionable, not generic
- Quote or paraphrase actual feedback when relevant
- Each point should be a complete, standalone insight
- Aim for 2-5 points per category (fewer is fine if feedback is limited)
- If a category has no relevant feedback, use an empty list
- Focus on what will help the product team improve the service

You MUST respond in valid JSON format with this exact structure:
{
    "pain_points": ["specific pain point 1", "specific pain point 2"],
    "positive_feedback": ["positive point 1", "positive point 2"],
    "improvement_suggestions": ["suggestion 1", "suggestion 2"],
    "key_themes": ["theme 1", "theme 2"]
}"""


class FeedbackSummarizer:
    """Analyzes feedback responses and generates structured summaries using LLM."""

    def __init__(self, provider: str = "openai", model: str = "modal"):
        """Initialize the summarizer with an LLM provider.

        Args:
            provider: LLM provider to use (openai, ollama)
            model: Model name for the provider
        """
        self.provider_name = provider
        self.model = model
        self.llm_provider = LLMProviderFactory.create(provider, model=model)

    def generate_summary(
        self,
        service_name: str,
        service_description: str,
        prompt: str,
        responses: list[StoredPersonaFeedback]
    ) -> FeedbackSummary:
        """Generate a structured summary from feedback responses.

        Args:
            service_name: Name of the service being evaluated
            service_description: Description of what the service does
            prompt: The question/prompt that was sent to personas
            responses: List of feedback responses from personas

        Returns:
            FeedbackSummary with extracted insights

        Raises:
            LLMClientError: If summary generation fails
        """
        # Filter out failed responses
        successful_responses = [r for r in responses if r.response and not r.error]

        if not successful_responses:
            raise LLMClientError("No successful responses to summarize")

        # Build user message with all feedback
        user_message = self._build_user_message(
            service_name, service_description, prompt, successful_responses
        )

        # Call LLM with retry logic
        for attempt in range(3):
            try:
                summary_data = self._call_llm(user_message, attempt)
                return FeedbackSummary(
                    pain_points=summary_data.get("pain_points", []),
                    positive_feedback=summary_data.get("positive_feedback", []),
                    improvement_suggestions=summary_data.get("improvement_suggestions", []),
                    key_themes=summary_data.get("key_themes", []),
                    generated_at=datetime.now(),
                    model_used=self.model
                )
            except json.JSONDecodeError as e:
                if attempt == 2:
                    raise LLMClientError(f"Failed to parse summary JSON after 3 attempts: {e}")
                continue
            except Exception as e:
                if attempt == 2:
                    raise LLMClientError(f"Summary generation failed: {e}")
                continue

        raise LLMClientError("Exhausted retries without generating summary")

    def _build_user_message(
        self,
        service_name: str,
        service_description: str,
        prompt: str,
        responses: list[StoredPersonaFeedback]
    ) -> str:
        """Build the user message containing all feedback for analysis."""
        # Format each response
        feedback_sections = []
        for r in responses:
            feedback_sections.append(
                f"**{r.persona_name}** (ID: {r.persona_id}):\n{r.response}"
            )

        feedback_text = "\n\n---\n\n".join(feedback_sections)

        return f"""## Service: {service_name}

### Description:
{service_description}

### Question Asked to Personas:
{prompt}

### Feedback Responses ({len(responses)} personas):

{feedback_text}

---

Please analyze the above feedback and provide a structured summary in JSON format."""

    def _call_llm(self, user_message: str, attempt: int = 0) -> dict:
        """Call the LLM (Modal or OpenAI) to generate summary."""
        import json
        from src.llm_providers.factory import LLMProviderFactory

        # 1. Use Modal if that's what we are configured for
        if self.provider_name == "modal":
            # Create the provider to get the connection details
            provider = LLMProviderFactory.create("modal", model=self.model)

            # Build the prompt
            full_prompt = (
                f"System: {SUMMARY_SYSTEM_PROMPT}\n"
                f"Task: Analyze the following feedback and extract insights.\n"
                f"Feedback Data: {user_message}\n"
                "IMPORTANT: You must respond in valid JSON with 'pain_points', 'positive_feedback', 'improvement_suggestions', and 'key_themes'."
            )

            try:
                # Call the NEW summarize function we just added to Modal
                response_str = provider.remote_model.summarize.remote(full_prompt)
                return json.loads(response_str)
            except Exception as e:
                raise LLMClientError(f"Modal summary failed: {e}")

        # 2. Fallback to OpenAI (Existing Code)
        import os
        from openai import OpenAI

        # Only check for key if we are explicitly using OpenAI
        if self.provider_name == "openai":
            api_key = os.getenv("OPENAI_API_KEY")
            if not api_key:
                raise LLMClientError("OPENAI_API_KEY not found. Please use --provider modal")

            client = OpenAI(api_key=api_key)
            # ... (rest of the original OpenAI logic can stay here if you want to keep it)
            # For brevity, if you only use Modal, you can delete the rest.

        raise LLMClientError(f"Provider {self.provider_name} not supported for summaries.")
