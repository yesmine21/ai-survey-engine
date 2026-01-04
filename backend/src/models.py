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

# Type aliases for backward compatibility
from typing import List as _List

PersonaList = _List[Persona]
QuestionList = _List[Question]
SurveyResponseList = _List[SurveyResponse]