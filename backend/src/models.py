"""Data models for the AI Survey Engine."""
from pydantic import BaseModel, Field, field_validator
from typing import Dict
from datetime import datetime

class Question(BaseModel):
    id : str = Field(..., description="Unique question identifier")
    text : str = Field(...,description="the question text")
    options : Dict[str,str] = Field(..., description="option keys to labels")
    @field_validator("options")
    @classmethod
    def must_have_multiple_options(cls, v : Dict[str,str])-> Dict[str,str]:
        if len(v)<2 :
            raise ValueError ("A quetion must have at least two options")
        return v

class Demographics(BaseModel):
    """Demographic information"""
    age_range: str | None = Field(default=None, description="Age range (e.g., '25-35', '40-50')")
    occupation: str | None = Field(default=None, description="Job or profession")
    education: str | None = Field(default=None, description="Education level")

class PersonalityInfo(BaseModel):
    """Personality characteristics"""
    traits: list[str] = Field(default_factory=list, description="Key personality traits")
    communication_style: str | None = Field(default=None, description="How they communicate")
    decision_making_style: str | None = Field(default=None, description="How they make decisions")

class TechnologyProfile(BaseModel):
    """Technology usage and preferences"""
    tech_savviness: str | None = Field(default=None, description="Tech skill level")
    preferred_devices: list[str] = Field(default_factory=list, description="Devices they prefer")

class ValuesAndGoals(BaseModel):
    """What drives and frustrates the persona"""
    background: str | None = Field(default=None, description="Personal background story")
    values: list[str] = Field(default_factory=list, description="What they value most")
    goals: list[str] = Field(default_factory=list, description="What they want to achieve")
    frustrations: list[str] = Field(default_factory=list, description="What annoys them")

class BehavioralProfile(BaseModel):
    """Behavioral patterns"""
    usage_frequency: str | None = Field(default=None, description="How often they use similar services")
    attention_span: str | None = Field(default=None, description="Focus duration")
    risk_tolerance: str | None = Field(default=None, description="Comfort with new things")

class AccessibilityProfile(BaseModel):
    """Accessibility needs and assistive technology"""
    accessibility_needs: str | None = Field(default=None, description="Physical accessibility requirements (e.g., 'Wheelchair user', 'Visual impairment', 'None')")
    assistive_technology: str | None = Field(default=None, description="Assistive technology used (e.g., 'Screen reader', 'None')")

class IdentityProfile(BaseModel):
    """Sexual orientation, gender identity, and ethnicity"""
    sexual_orientation: str | None = Field(default=None, description="Sexual orientation")
    gender_identity: str | None = Field(default=None, description="Gender identity")
    ethnicity: str | None = Field(default=None, description="Ethnicity/cultural background (e.g., 'German', 'Turkish-German', 'Greek', 'Italian', 'Middle Eastern', 'Asian', 'Mixed')")

class FamilyProfile(BaseModel):
    """Family and household context"""
    household_type: str | None = Field(default=None, description="Type of household (e.g., 'Single', 'Couple', 'Family with children', 'Multi-generational')")
    dependents: str | None = Field(default=None, description="Dependents (e.g., '2 children under 10', 'Elderly parent', 'None')")

class SocioeconomicProfile(BaseModel):
    """Socioeconomic context"""
    employment_status: str | None = Field(default=None, description="Employment status (e.g., 'Employed full-time', 'Retired', 'Student', 'Unemployed')")
    housing_situation: str | None = Field(default=None, description="Housing situation (e.g., 'Owner', 'Renter')")
    income_level: str | None = Field(default=None, description="Income level (e.g., 'Low', 'Middle', 'High')")

class Persona(BaseModel):
    """A synthetic persona who will answer the survey"""
    # Core Identity
    id: str = Field(..., description="Unique identifier")
    name: str = Field(..., description="Display name")
    system_prompt: str = Field(..., description="Description of the persona")
    temperature_offset: float = Field(default=0.0, description="Adjust response randomness")

    # Categorized Information
    demographics: Demographics = Field(default_factory=Demographics)
    personality: PersonalityInfo = Field(default_factory=PersonalityInfo)
    technology: TechnologyProfile = Field(default_factory=TechnologyProfile)
    values_and_goals: ValuesAndGoals = Field(default_factory=ValuesAndGoals)
    behavior: BehavioralProfile = Field(default_factory=BehavioralProfile)
    accessibility: AccessibilityProfile = Field(default_factory=AccessibilityProfile)
    identity: IdentityProfile = Field(default_factory=IdentityProfile)
    family: FamilyProfile = Field(default_factory=FamilyProfile)
    socioeconomic: SocioeconomicProfile = Field(default_factory=SocioeconomicProfile)

class StoredPersonaFeedback(BaseModel):
    """Stored feedback from a single persona."""
    persona_id: str
    persona_name: str
    response: str
    error: str | None = None


class FeedbackSummary(BaseModel):
    """AI-generated summary of feedback from multiple personas."""
    pain_points: list[str] = Field(default_factory=list, description="Problems, frustrations, barriers identified")
    positive_feedback: list[str] = Field(default_factory=list, description="What personas liked about the service")
    improvement_suggestions: list[str] = Field(default_factory=list, description="Recommendations for improvement")
    key_themes: list[str] = Field(default_factory=list, description="Common patterns across responses")
    generated_at: datetime = Field(default_factory=datetime.now, description="When summary was generated")
    model_used: str = Field(default="", description="LLM model used for generation")


class StoredFeedback(BaseModel):
    """Stored feedback results for a service."""
    prompt: str
    responses: list[StoredPersonaFeedback]
    total_personas: int
    successful: int
    failed: int
    collected_at: datetime = Field(default_factory=datetime.now)
    summary: FeedbackSummary | None = Field(default=None, description="AI-generated summary of feedback")


class Service(BaseModel):
    """A city service that needs feedback from personas"""
    id: str = Field(..., description="Unique identifier (e.g., 'pothole_app')")
    name: str = Field(..., description="Display name (e.g., 'Pothole Reporting App')")
    description: str = Field(..., description="What the service does")
    prompt: str = Field(default="", description="The question/context to send to personas")
    persona_ids: list[str] = Field(default_factory=list, description="Which personas to get feedback from")
    status: str = Field(default="draft", description="Service status: draft, active, completed")
    last_feedback: StoredFeedback | None = Field(default=None, description="Most recent feedback results")
    created_at: datetime = Field(default_factory=datetime.now, description="Creation timestamp")
    updated_at: datetime = Field(default_factory=datetime.now, description="Last update timestamp")

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: str) -> str:
        allowed = ["draft", "active", "completed"]
        if v not in allowed:
            raise ValueError(f"Status must be one of: {', '.join(allowed)}")
        return v


class ServiceCreate(BaseModel):
    """Request model for creating a service"""
    id: str = Field(..., description="Unique identifier")
    name: str = Field(..., description="Display name")
    description: str = Field(..., description="What the service does")
    prompt: str = Field(default="", description="The question to ask personas")
    persona_ids: list[str] = Field(default_factory=list, description="Personas to include")


class ServiceUpdate(BaseModel):
    """Request model for updating a service (all fields optional)"""
    name: str | None = None
    description: str | None = None
    prompt: str | None = None
    persona_ids: list[str] | None = None
    status: str | None = None

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: str | None) -> str | None:
        if v is not None:
            allowed = ["draft", "active", "completed"]
            if v not in allowed:
                raise ValueError(f"Status must be one of: {', '.join(allowed)}")
        return v


class LLMResponse(BaseModel):
    """The response format we expect from the LLM"""
    choice_id : str = Field(..., description = "Selected option (A,B, C...)")
    reasoning : str = Field(..., description="why this choice was made")

class SurveyResponse(BaseModel):
    """A survey responose from a persona"""
    timestamp : datetime = Field(default_factory=datetime.now, description="Time of response")
    persona_id : str = Field(..., description="Which persona answered")
    question_id : str = Field(..., description="Which question was answered")
    chosen_option: str = Field(..., description="Which option was chosen")
    reasoning : str = Field(..., description="Reasoning behind the choice")
    model_used : str = Field(..., description="LLM model used for response")
    iteration: int = Field(..., description="Run iteration number")

class FeedbackRequest(BaseModel):
    """Request to broadcast a question to multiple personas."""
    service_id: str | None = Field(default=None, description="Service ID to get prompt and personas from")
    prompt: str | None = Field(default=None, description="Direct prompt (if not using service_id)")
    persona_ids: list[str] | None = Field(default=None, description="Persona IDs (if not using service_id)")
    provider: str = Field(default="openai", description="LLM provider to use")
    model: str = Field(default="gpt-3.5-turbo", description="Model to use")

    @field_validator("prompt")
    @classmethod
    def validate_request(cls, v, info):
        # This runs after service_id is set
        return v


class PersonaFeedback(BaseModel):
    """Feedback from a single persona."""
    persona_id: str = Field(..., description="Persona who provided feedback")
    persona_name: str = Field(..., description="Display name of the persona")
    response: str = Field(..., description="The feedback response")
    error: str | None = Field(default=None, description="Error message if feedback failed")


class FeedbackResponse(BaseModel):
    """Aggregated feedback from all personas."""
    service_id: str | None = Field(default=None, description="Service ID if used")
    prompt: str = Field(..., description="The prompt that was sent")
    responses: list[PersonaFeedback] = Field(..., description="Feedback from each persona")
    total_personas: int = Field(..., description="Number of personas queried")
    successful: int = Field(..., description="Number of successful responses")
    failed: int = Field(..., description="Number of failed responses")


class GenerateSummaryRequest(BaseModel):
    """Request to generate a feedback summary."""
    provider: str = Field(default="openai", description="LLM provider to use")
    model: str = Field(default="gpt-4", description="Model for summary generation")


class GenerateSummaryResponse(BaseModel):
    """Response with generated summary."""
    service_id: str = Field(..., description="Service ID")
    summary: FeedbackSummary = Field(..., description="Generated feedback summary")


# ============================================================================
# MULTIMODAL MODELS (Phase 10: Voice & File Attachments)
# ============================================================================

class AttachmentMetadata(BaseModel):
    """Metadata for file attachments."""
    width: int | None = Field(default=None, description="Image width in pixels")
    height: int | None = Field(default=None, description="Image height in pixels")
    page_count: int | None = Field(default=None, description="Number of pages in document")
    duration: float | None = Field(default=None, description="Audio duration in seconds")


class Attachment(BaseModel):
    """File attachment with processed data."""
    id: str = Field(..., description="Unique attachment identifier")
    type: str = Field(..., description="Attachment type: image, document, or audio")
    filename: str = Field(..., description="Original filename")
    file_type: str = Field(..., description="MIME type (e.g., image/png, application/pdf)")
    size_bytes: int = Field(..., description="File size in bytes")
    preview_url: str | None = Field(default=None, description="Base64 data URL for preview (images)")
    extracted_text: str | None = Field(default=None, description="Extracted text content (documents)")
    metadata: AttachmentMetadata = Field(default_factory=AttachmentMetadata, description="Additional metadata")


class TranscriptionResponse(BaseModel):
    """Response from audio transcription (Whisper)."""
    text: str = Field(..., description="Transcribed text")
    language: str = Field(..., description="Detected or specified language code")
    duration_seconds: float = Field(..., description="Audio duration in seconds")


class TTSRequest(BaseModel):
    """Request for text-to-speech conversion."""
    text: str = Field(..., description="Text to convert to speech (max 4096 characters)")
    voice: str = Field(default="alloy", description="Voice to use: alloy, echo, fable, onyx, nova, shimmer")
    speed: float = Field(default=1.0, description="Playback speed (0.25 to 4.0)")

    @field_validator("text")
    @classmethod
    def validate_text_length(cls, v: str) -> str:
        if len(v) > 4096:
            raise ValueError("Text must be 4096 characters or less")
        return v

    @field_validator("voice")
    @classmethod
    def validate_voice(cls, v: str) -> str:
        allowed = ["alloy", "echo", "fable", "onyx", "nova", "shimmer"]
        if v not in allowed:
            raise ValueError(f"Voice must be one of: {', '.join(allowed)}")
        return v

    @field_validator("speed")
    @classmethod
    def validate_speed(cls, v: float) -> float:
        if not 0.25 <= v <= 4.0:
            raise ValueError("Speed must be between 0.25 and 4.0")
        return v


class TTSResponse(BaseModel):
    """Response from text-to-speech conversion."""
    audio_url: str = Field(..., description="Base64-encoded audio data URL (MP3 format)")
    duration_seconds: float = Field(..., description="Estimated audio duration in seconds")


class AttachmentData(BaseModel):
    """Attachment data in chat messages."""
    attachment_id: str = Field(..., description="Unique attachment identifier")
    type: str = Field(..., description="Attachment type: image or document")
    data: str = Field(..., description="Base64 image data or extracted text content")
    filename: str = Field(..., description="Original filename")
    metadata: dict = Field(default_factory=dict, description="Additional metadata")


class ChatMessage(BaseModel):
    """A chat message in conversation history."""
    role: str = Field(..., description="Message role: user or assistant")
    content: str = Field(..., description="Message content")


class ChatRequest(BaseModel):
    """Request for 1:1 chat with a persona."""
    persona_id: str = Field(..., description="Persona to chat with")
    question: str = Field(..., description="User's message/question")
    service_context: str = Field(default="", description="Optional service context")
    conversation_history: list[ChatMessage] = Field(default_factory=list, description="Previous messages")
    response_length: str = Field(default="auto", description="Response length: auto, short, medium, long")
    provider: str = Field(default="openai", description="LLM provider: openai or ollama")
    model: str = Field(default="gpt-3.5-turbo", description="Model to use")


class ChatResponse(BaseModel):
    """Response from chat endpoint."""
    persona_id: str = Field(..., description="Persona who responded")
    question: str = Field(..., description="Original question")
    response: str = Field(..., description="Persona's response")


class MultimodalChatRequest(BaseModel):
    """Request for chat with file attachments and optional TTS."""
    persona_id: str = Field(..., description="Persona to chat with")
    message: str = Field(..., description="User's message")
    conversation_history: list[ChatMessage] = Field(default_factory=list, description="Previous messages")
    attachments: list[AttachmentData] = Field(default_factory=list, description="File attachments")
    provider: str = Field(default="openai", description="LLM provider: openai or ollama")
    model: str = Field(default="gpt-4o", description="Model to use (vision-capable for images)")
    enable_tts: bool = Field(default=False, description="Generate TTS audio for response")


class MultimodalChatResponse(BaseModel):
    """Response from multimodal chat endpoint."""
    persona_id: str = Field(..., description="Persona who responded")
    question: str = Field(..., description="Original message")
    response: str = Field(..., description="Persona's response")
    audio_url: str | None = Field(default=None, description="TTS audio data URL (if enabled)")
    context_used: dict = Field(default_factory=dict, description="Metadata about attachments processed")


# ============================================================================
# PERSONA GENERATION MODELS (Phase 11: Random Persona Generation)
# ============================================================================

class GeneratePersonaRequest(BaseModel):
    """Request to generate a single AI persona."""
    provider: str = Field(default="openai", description="LLM provider to use")
    model: str = Field(default="gpt-4", description="Model to use for generation")
    age_range: str | None = Field(default=None, description="Optional age range constraint")
    occupation: str | None = Field(default=None, description="Optional occupation constraint")
    tech_savviness: str | None = Field(default=None, description="Optional tech skill constraint")
    ethnicity: str | None = Field(default=None, description="Optional ethnicity/cultural background constraint")
    sexual_orientation: str | None = Field(default=None, description="Optional sexual orientation constraint")
    gender_identity: str | None = Field(default=None, description="Optional gender identity constraint")


class GenerateBatchRequest(BaseModel):
    """Request to generate multiple AI personas."""
    count: int = Field(..., description="Number of personas to generate", ge=1, le=50)
    provider: str = Field(default="openai", description="LLM provider to use")
    model: str = Field(default="gpt-4", description="Model to use for generation")
    diverse: bool = Field(default=True, description="Apply diversity constraints")


class GeneratePersonaResponse(BaseModel):
    """Response with generated persona."""
    persona: Persona = Field(..., description="Generated persona")
    saved: bool = Field(..., description="Whether persona was saved to database")


class GenerateBatchResponse(BaseModel):
    """Response with generated personas."""
    personas: list[Persona] = Field(..., description="Generated personas")
    total_generated: int = Field(..., description="Number of personas generated")
    total_saved: int = Field(..., description="Number of personas saved")
    failed: int = Field(..., description="Number of failed generations")


# Type aliases for backward compatibility
from typing import List as _List

PersonaList = _List[Persona]
QuestionList = _List[Question]
SurveyResponseList = _List[SurveyResponse]
ServiceList = _List[Service]