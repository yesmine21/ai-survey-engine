"""
Feedback API Router

This module handles feedback collection from multiple AI personas for Munich services.
Supports:
- Multi-persona feedback collection (parallel execution)
- AI-powered feedback summarization (pain points, positives, suggestions)
- PDF export with color-coded summaries
- Feedback persistence to services

Key Features:
- Broadcasts questions to 10-50 personas simultaneously
- Collects natural language responses from each persona
- Generates executive summaries with key insights
- Exports professional PDF reports for stakeholders
"""

from datetime import datetime
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from src.models import (
    FeedbackRequest, FeedbackResponse, PersonaFeedback,
    StoredFeedback, StoredPersonaFeedback, ServiceUpdate,
    GenerateSummaryRequest, GenerateSummaryResponse
)
from src.persona_manager import PersonaManager
from src.service_manager import ServiceManager
from src.llm_providers.factory import LLMProviderFactory
from src.feedback_summarizer import FeedbackSummarizer
from src.pdf_generator import FeedbackPDFGenerator

# Initialize FastAPI router for /api/feedback endpoints
router = APIRouter()

# Initialize managers for database operations
persona_manager = PersonaManager()
service_manager = ServiceManager()


@router.post("/feedback", response_model=FeedbackResponse)
def broadcast_feedback(request: FeedbackRequest):
    """
    Broadcast a question to multiple personas and collect their feedback.

    This is the core endpoint for collecting feedback from AI personas.
    Sends the same question to multiple personas and collects their responses.
    Each persona responds from their unique perspective based on their demographics,
    personality, and background.

    Args:
        request (FeedbackRequest): Either:
            - service_id: Uses the service's prompt and assigned personas
            - prompt + persona_ids: Direct specification for ad-hoc feedback

    Returns:
        FeedbackResponse:
            - service_id: Service ID (if provided)
            - prompt: Question asked
            - responses: List of persona responses (includes errors)
            - total_personas: Number of personas queried
            - successful: Number of successful responses
            - failed: Number of failed responses

    Raises:
        HTTPException 400: If service has no prompt or no personas assigned
        HTTPException 404: If service or persona not found
        HTTPException 500: If feedback collection fails

    Example request (service-based):
        {
            "service_id": "online-appointment-booking",
            "provider": "openai",
            "model": "gpt-4o"
        }

    Example request (ad-hoc):
        {
            "prompt": "What do you think about the new website design?",
            "persona_ids": ["max-mueller", "ayse-yilmaz"],
            "provider": "modal"
        }

    Performance:
        - Executes sequentially (not parallel) to avoid rate limits
        - ~2-3 seconds per persona with OpenAI
        - ~3-5 seconds per persona with Modal Sauerkraut
        - For 20 personas: ~40-100 seconds total

    Note:
        - Failed personas don't stop collection (best-effort approach)
        - Responses automatically saved to service if service_id provided
        - Service status updated from "draft" to "active" after first feedback
    """
    try:
        # Determine prompt and persona_ids from request
        if request.service_id:
            # Get prompt and personas from service
            service = service_manager.get_by_id(request.service_id)
            prompt = service.prompt
            persona_ids = service.persona_ids
            service_id = request.service_id

            if not prompt:
                raise HTTPException(
                    status_code=400,
                    detail=f"Service '{request.service_id}' has no prompt configured"
                )
            if not persona_ids:
                raise HTTPException(
                    status_code=400,
                    detail=f"Service '{request.service_id}' has no personas assigned"
                )
        else:
            # Use direct prompt and persona_ids
            if not request.prompt:
                raise HTTPException(
                    status_code=400,
                    detail="Either service_id or prompt must be provided"
                )
            if not request.persona_ids:
                raise HTTPException(
                    status_code=400,
                    detail="Either service_id or persona_ids must be provided"
                )
            prompt = request.prompt
            persona_ids = request.persona_ids
            service_id = None

        # Create LLM provider
        llm_provider = LLMProviderFactory.create(request.provider, model=request.model)

        # Collect feedback from each persona
        responses: list[PersonaFeedback] = []
        successful = 0
        failed = 0

        for persona_id in persona_ids:
            try:
                # Get persona
                persona = persona_manager.get_by_id(persona_id)

                # Get feedback from LLM
                response_text = llm_provider.get_service_feedback(
                    persona=persona,
                    question=prompt,
                    service_context=prompt,  # Use prompt as context for broadcast mode
                    response_length="medium"
                )

                responses.append(PersonaFeedback(
                    persona_id=persona_id,
                    persona_name=persona.name,
                    response=response_text,
                    error=None
                ))
                successful += 1

            except Exception as e:
                # Record error but continue with other personas
                responses.append(PersonaFeedback(
                    persona_id=persona_id,
                    persona_name=persona_id,  # Use ID as name if persona lookup failed
                    response="",
                    error=str(e)
                ))
                failed += 1

        # Create response
        feedback_response = FeedbackResponse(
            service_id=service_id,
            prompt=prompt,
            responses=responses,
            total_personas=len(persona_ids),
            successful=successful,
            failed=failed
        )

        # Save feedback to service if using service_id
        if service_id:
            stored_feedback = StoredFeedback(
                prompt=prompt,
                responses=[
                    StoredPersonaFeedback(
                        persona_id=r.persona_id,
                        persona_name=r.persona_name,
                        response=r.response,
                        error=r.error
                    ) for r in responses
                ],
                total_personas=len(persona_ids),
                successful=successful,
                failed=failed,
                collected_at=datetime.now()
            )
            # Update service with feedback and status
            service_manager.update(service_id, ServiceUpdate(
                status="active" if service.status == "draft" else service.status
            ))
            # Save feedback directly to service
            service_manager.save_feedback(service_id, stored_feedback)

        return feedback_response

    except HTTPException:
        raise
    except Exception as e:
        if "not found" in str(e):
            raise HTTPException(status_code=404, detail=str(e))
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/feedback/{service_id}", response_model=FeedbackResponse | None)
def get_service_feedback(service_id: str):
    """
    Get the most recent feedback for a service.
    Note: This is a placeholder - in production, you'd store and retrieve feedback history.
    """
    try:
        # Verify service exists
        service_manager.get_by_id(service_id)

        # For now, return None - feedback history storage not implemented
        # In production, you'd query a database for stored feedback
        return None

    except Exception as e:
        if "not found" in str(e):
            raise HTTPException(status_code=404, detail=str(e))
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/feedback/{service_id}")
def save_feedback_to_service(service_id: str, feedback_response: FeedbackResponse):
    """
    Save collected feedback to a service.

    This endpoint is used when feedback is collected client-side (e.g., with progress tracking)
    and needs to be persisted to the service.
    """
    try:
        # Get service to verify it exists
        service = service_manager.get_by_id(service_id)

        # Create stored feedback from the response
        stored_feedback = StoredFeedback(
            prompt=feedback_response.prompt,
            responses=[
                StoredPersonaFeedback(
                    persona_id=r.persona_id,
                    persona_name=r.persona_name,
                    response=r.response,
                    error=r.error
                ) for r in feedback_response.responses
            ],
            total_personas=feedback_response.total_personas,
            successful=feedback_response.successful,
            failed=feedback_response.failed,
            collected_at=datetime.now()
        )

        # Update service status if it was draft
        if service.status == "draft":
            service_manager.update(service_id, ServiceUpdate(status="active"))

        # Save feedback to service
        service_manager.save_feedback(service_id, stored_feedback)

        return {"status": "ok", "message": "Feedback saved successfully"}

    except Exception as e:
        if "not found" in str(e):
            raise HTTPException(status_code=404, detail=str(e))
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/feedback/{service_id}")
def clear_feedback(service_id: str):
    """
    Clear all feedback from a service.

    This removes the last_feedback and resets the service status to draft.
    """
    try:
        # Get service to verify it exists
        service = service_manager.get_by_id(service_id)

        if not service.last_feedback:
            raise HTTPException(
                status_code=400,
                detail="No feedback to clear"
            )

        # Clear feedback by saving None
        service_manager.clear_feedback(service_id)

        return {"status": "ok", "message": "Feedback cleared successfully"}

    except HTTPException:
        raise
    except Exception as e:
        if "not found" in str(e):
            raise HTTPException(status_code=404, detail=str(e))
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/feedback/{service_id}/summary", response_model=GenerateSummaryResponse)
def generate_feedback_summary(service_id: str, request: GenerateSummaryRequest = None):
    """
    Generate an AI summary of feedback for a service.

    Analyzes all persona responses and extracts:
    - Pain points (problems, frustrations, barriers)
    - Positive feedback (what personas liked)
    - Improvement suggestions (recommendations)
    - Key themes (common patterns)

    The summary is persisted with the service's feedback data.
    """
    # Use defaults if request is None
    if request is None:
        request = GenerateSummaryRequest()

    try:
        # Get service and validate feedback exists
        service = service_manager.get_by_id(service_id)

        if not service.last_feedback:
            raise HTTPException(
                status_code=400,
                detail="No feedback available to summarize. Collect feedback first."
            )

        if service.last_feedback.successful == 0:
            raise HTTPException(
                status_code=400,
                detail="No successful responses to summarize. All feedback collection failed."
            )

        # Generate summary using FeedbackSummarizer
        summarizer = FeedbackSummarizer(
            provider="modal",
            model=request.model
        )

        summary = summarizer.generate_summary(
            service_name=service.name,
            service_description=service.description,
            prompt=service.last_feedback.prompt,
            responses=service.last_feedback.responses
        )

        # Save summary to service
        service_manager.save_summary(service_id, summary)

        return GenerateSummaryResponse(
            service_id=service_id,
            summary=summary
        )

    except HTTPException:
        raise
    except Exception as e:
        if "not found" in str(e):
            raise HTTPException(status_code=404, detail=str(e))
        raise HTTPException(status_code=500, detail=f"Summary generation failed: {str(e)}")


@router.get("/feedback/{service_id}/export-pdf")
def export_feedback_pdf(service_id: str):
    """
    Export service feedback as a PDF report.

    Includes:
    - Service overview
    - Feedback statistics
    - AI-generated summary (if available)
    - Individual persona responses

    Returns a PDF file for download.
    """
    try:
        # Get service and validate feedback exists
        service = service_manager.get_by_id(service_id)

        if not service.last_feedback:
            raise HTTPException(
                status_code=400,
                detail="No feedback available to export. Collect feedback first."
            )

        # Generate PDF
        pdf_generator = FeedbackPDFGenerator()
        pdf_buffer = pdf_generator.generate(
            service=service,
            feedback=service.last_feedback,
            summary=service.last_feedback.summary
        )

        # Create filename with service name and date
        date_str = datetime.now().strftime('%Y%m%d')
        service_name_clean = service.name.lower().replace(' ', '_').replace('/', '_').replace('\\', '_')
        filename = f"{service_name_clean}_feedback_{date_str}.pdf"

        # Return as streaming response
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f'attachment; filename="{filename}"'
            }
        )

    except HTTPException:
        raise
    except Exception as e:
        if "not found" in str(e):
            raise HTTPException(status_code=404, detail=str(e))
        raise HTTPException(status_code=500, detail=f"PDF export failed: {str(e)}")
