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

class Persona(BaseModel):
    """a sythetic persona who will answer the survey"""
    id : str = Field(...,description = "Unique identifier")
    name : str = Field(..., description = "Display name")
    system_prompt : str = Field(..., description = "Description of the persona")
    temperature_offset : float = Field(default = 0.0, description = "Adjust response randomness(-1.0 to 1.0)")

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