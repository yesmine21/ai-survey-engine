from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from src.persona_manager import PersonaManager
from src.llm_providers.factory import LLMProviderFactory

router = APIRouter()
manager = PersonaManager()

class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str

class ChatRequest(BaseModel):
    persona_id: str
    question: str
    service_context: str  # Description of the service being evaluated
    conversation_history: Optional[List[ChatMessage]] = None  # Previous messages in conversation
    response_length: str = "auto"  # "auto", "short", "medium", or "long"
    provider: str = "openai"  # Default to OpenAI
    model: str = "gpt-3.5-turbo"

class ChatResponse(BaseModel):
    persona_id: str
    question: str
    response: str

@router.post("/chat", response_model=ChatResponse)
def chat_with_persona(request: ChatRequest):
    """Get freeform feedback from a persona with conversation history support"""
    try:
        persona = manager.get_by_id(request.persona_id)
        llm_provider = LLMProviderFactory.create(request.provider, model=request.model)

        # Convert conversation history to list of dicts if provided
        history = None
        if request.conversation_history:
            history = [{"role": msg.role, "content": msg.content} for msg in request.conversation_history]

        response = llm_provider.get_service_feedback(
            persona,
            request.question,
            request.service_context,
            request.response_length,
            conversation_history=history
        )
        return ChatResponse(
            persona_id=request.persona_id,
            question=request.question,
            response=response
        )
    except Exception as e:
        if "not found" in str(e):
            raise HTTPException(status_code=404, detail=str(e))
        raise HTTPException(status_code=500, detail=str(e))