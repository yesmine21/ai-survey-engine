"""Voice API router for audio transcription and text-to-speech."""

import os
import tempfile
from fastapi import APIRouter, File, UploadFile, HTTPException
from src.models import TranscriptionResponse, TTSRequest, TTSResponse
from src.llm_providers.factory import LLMProviderFactory
from src.exceptions import LLMClientError

router = APIRouter()


@router.post("/voice/transcribe", response_model=TranscriptionResponse)
async def transcribe_audio(
    audio_file: UploadFile = File(...),
    language: str = None
):
    """
    Transcribe audio to text using OpenAI Whisper.

    Args:
        audio_file: Audio file (webm, mp3, wav, m4a, max 25MB)
        language: Optional language code (e.g., 'en', 'de')

    Returns:
        TranscriptionResponse with text, language, and duration

    Raises:
        400: File too large or invalid format
        415: Unsupported media type
        500: Transcription failed
    """
    # Validate file size (25MB limit for Whisper)
    content = await audio_file.read()
    file_size_mb = len(content) / (1024 * 1024)

    if file_size_mb > 25:
        raise HTTPException(
            status_code=400,
            detail=f"File too large ({file_size_mb:.1f}MB). Maximum size is 25MB."
        )

    # Validate file type
    allowed_types = [
        "audio/webm",
        "audio/mpeg",
        "audio/mp3",
        "audio/wav",
        "audio/x-wav",
        "audio/m4a",
        "audio/mp4"
    ]

    if audio_file.content_type and audio_file.content_type not in allowed_types:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported audio format: {audio_file.content_type}. "
                   f"Supported formats: webm, mp3, wav, m4a"
        )

    # Save to temporary file (Whisper API requires file path)
    temp_file = None
    try:
        # Create temp file with appropriate extension
        file_ext = os.path.splitext(audio_file.filename)[1] or ".webm"
        temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=file_ext)
        temp_file.write(content)
        temp_file.close()

        # Get OpenAI provider and transcribe
        # Note: Only OpenAI provider supports transcription
        provider = LLMProviderFactory.create("openai")
        result = provider.transcribe_audio(temp_file.name, language)

        return TranscriptionResponse(
            text=result["text"],
            language=result["language"],
            duration_seconds=result["duration_seconds"]
        )

    except LLMClientError as e:
        raise HTTPException(status_code=500, detail=str(e))

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Transcription failed: {str(e)}"
        )

    finally:
        # Clean up temp file
        if temp_file and os.path.exists(temp_file.name):
            try:
                os.unlink(temp_file.name)
            except Exception:
                pass  # Ignore cleanup errors


@router.post("/voice/tts", response_model=TTSResponse)
async def text_to_speech(request: TTSRequest):
    """
    Convert text to speech using OpenAI TTS.

    Args:
        request: TTSRequest with text, voice, and speed

    Returns:
        TTSResponse with base64 audio URL and duration

    Raises:
        400: Text too long or invalid parameters
        500: TTS generation failed
    """
    try:
        # Get OpenAI provider and generate speech
        # Note: Only OpenAI provider supports TTS
        provider = LLMProviderFactory.create("openai")
        result = provider.text_to_speech(
            text=request.text,
            voice=request.voice,
            speed=request.speed
        )

        return TTSResponse(
            audio_url=result["audio_url"],
            duration_seconds=result["duration_seconds"]
        )

    except LLMClientError as e:
        # Check if it's a validation error
        error_msg = str(e)
        if "exceeds" in error_msg or "limit" in error_msg:
            raise HTTPException(status_code=400, detail=error_msg)
        raise HTTPException(status_code=500, detail=error_msg)

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"TTS generation failed: {str(e)}"
        )
