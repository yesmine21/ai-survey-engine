"""Data models for the AI Survey Engine."""
from pydantic import BaseModel, Field, field_validator
from typing import Dict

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
    