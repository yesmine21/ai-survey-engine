"""
Chat API Router

This module handles 1:1 conversations with individual AI personas.
Supports:
- Text-based chat with conversation history
- Multimodal chat (images, documents, voice)
- Response length control (short, medium, long, auto)
- Context-aware conversations that remember previous messages

Use Cases:
- Deep dive interviews with specific personas
- Follow-up questions based on feedback
- Testing conversational interfaces
- Gathering detailed insights
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from src.persona_manager import PersonaManager
from src.llm_providers.factory import LLMProviderFactory
from src.models import MultimodalChatRequest, MultimodalChatResponse
from src.exceptions import LLMClientError

# Initialize FastAPI router for /api/chat endpoints
router = APIRouter()

# Initialize persona manager for database operations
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
    provider: str = "modal"  # Default to OpenAI
    model: str = "sauerkraut"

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


@router.post("/chat/multimodal", response_model=MultimodalChatResponse)
def chat_multimodal(request: MultimodalChatRequest):
    """
    Chat with a persona with support for file attachments and TTS.

    Supports:
    - Text messages
    - Image attachments (analyzed with GPT-4V or LLaVA)
    - Document attachments (text extracted and included in context)
    - Optional TTS generation for persona responses

    Args:
        request: MultimodalChatRequest with message, attachments, and options

    Returns:
        MultimodalChatResponse with persona response and optional audio

    Raises:
        404: Persona not found
        500: Processing failed
    """
    try:
        # Get persona
        persona = manager.get_by_id(request.persona_id)

        # Create LLM provider
        llm_provider = LLMProviderFactory.create(request.provider, model=request.model)

        # Build messages array for multimodal feedback
        messages = []

        # Add conversation history
        for msg in request.conversation_history:
            messages.append({
                "role": msg.role,
                "content": msg.content
            })

        # Build current message with attachments
        if request.attachments:
            # Multimodal message with content array
            content_parts = [{"type": "text", "text": request.message}]

            # Add attachments
            for attachment in request.attachments:
                if attachment.type == "image":
                    # Add image to content array
                    content_parts.append({
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:image/jpeg;base64,{attachment.data}",
                            "detail": "auto"
                        }
                    })
                elif attachment.type == "document":
                    # Append document text to the message
                    doc_text = f"\n\n[Attached document: {attachment.filename}]\n{attachment.data}"
                    content_parts[0]["text"] += doc_text

            messages.append({
                "role": "user",
                "content": content_parts
            })
        else:
            # Simple text message
            messages.append({
                "role": "user",
                "content": request.message
            })

        # Get response from LLM
        response_text = llm_provider.get_multimodal_feedback(persona, messages)

        # Generate TTS if requested
        audio_url = None
        if request.enable_tts:
            try:
                tts_result = llm_provider.text_to_speech(response_text)
                audio_url = tts_result["audio_url"]
            except LLMClientError:
                # TTS failed, but still return text response
                pass

        # Build context metadata
        context_used = {
            "images_analyzed": sum(1 for a in request.attachments if a.type == "image"),
            "documents_processed": sum(1 for a in request.attachments if a.type == "document"),
        }

        return MultimodalChatResponse(
            persona_id=request.persona_id,
            question=request.message,
            response=response_text,
            audio_url=audio_url,
            context_used=context_used
        )

    except Exception as e:
        if "not found" in str(e):
            raise HTTPException(status_code=404, detail=str(e))
        raise HTTPException(status_code=500, detail=str(e))