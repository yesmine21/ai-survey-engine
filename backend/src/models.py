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


# Type aliases for backward compatibility
from typing import List as _List

PersonaList = _List[Persona]
QuestionList = _List[Question]
SurveyResponseList = _List[SurveyResponse]
ServiceList = _List[Service]