"""API router for persona feedback history."""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from src.service_manager import ServiceManager
from src.persona_manager import PersonaManager

router = APIRouter()
service_manager = ServiceManager()
persona_manager = PersonaManager()


class PersonaFeedbackEntry(BaseModel):
    """A single feedback entry from a persona."""
    service_id: str
    service_name: str
    prompt: str
    response: str
    collected_at: str
    had_error: bool


class PersonaFeedbackHistoryResponse(BaseModel):
    """Complete feedback history for a persona."""
    persona_id: str
    persona_name: str
    total_feedback: int
    feedback_entries: list[PersonaFeedbackEntry]


@router.get("/personas/{persona_id}/feedback", response_model=PersonaFeedbackHistoryResponse)
def get_persona_feedback_history(persona_id: str):
    """
    Get all feedback that a persona has provided across all services.

    Returns feedback history with service context and timestamps.
    """
    try:
        # Verify persona exists
        persona = persona_manager.get_by_id(persona_id)

        # Get all services
        all_services = service_manager.get_all()

        # Collect feedback from this persona across all services
        feedback_entries = []

        for service in all_services:
            # Check if service has feedback
            if not service.last_feedback:
                continue

            # Look for this persona's response in the service feedback
            for response in service.last_feedback.responses:
                if response.persona_id == persona_id and not response.error:
                    feedback_entries.append(PersonaFeedbackEntry(
                        service_id=service.id,
                        service_name=service.name,
                        prompt=service.last_feedback.prompt,
                        response=response.response,
                        collected_at=service.last_feedback.collected_at.isoformat() if service.last_feedback.collected_at else "",
                        had_error=bool(response.error)
                    ))

        # Sort by date (newest first)
        feedback_entries.sort(
            key=lambda x: x.collected_at,
            reverse=True
        )

        return PersonaFeedbackHistoryResponse(
            persona_id=persona_id,
            persona_name=persona.name,
            total_feedback=len(feedback_entries),
            feedback_entries=feedback_entries
        )

    except Exception as e:
        if "not found" in str(e).lower():
            raise HTTPException(status_code=404, detail=str(e))
        raise HTTPException(status_code=500, detail=str(e))
