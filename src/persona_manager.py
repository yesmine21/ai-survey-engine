from pathlib import Path
import json
from src.models import Persona
from src.exceptions import LLMClientError

class PersonaManager:
    def __init__(self):
        self.storage_path = Path("data/input/personas.json")
    
    def get_all(self) -> list[Persona]:
        """Load all personas from JSON file"""
        try:
            if not self.storage_path.exists():
                return []
            with open(self.storage_path, 'r') as f:
                data = json.load(f)
            return [Persona(**p) for p in data]
        except Exception as e:
            raise LLMClientError(f"Failed to load personas: {e}")
    
    def get_by_id(self, persona_id: str) -> Persona:
        """Get a single persona by ID"""
        personas = self.get_all()
        for p in personas:
            if p.id == persona_id:
                return p
        raise LLMClientError(f"Persona {persona_id} not found")
    
    def create(self, persona : Persona):
        """Create a new persona and save to JSON file"""
        personas = self.get_all()
        for p in personas:
            if p.id == persona.id:
                raise LLMClientError(f"Persona {persona.id} already exists")
        personas.append(persona)
        self._save_all(personas)   
        return persona
    
    def _save_all(self, personas: list[Persona]):
        """Save all personas to JSON file"""
        try:
            with open(self.storage_path, 'w') as f:
                json.dump([p.model_dump() for p in personas], f, indent=4)
        except Exception as e:
            raise LLMClientError(f"Failed to save personas: {e}")
    
        
    def update(self, persona_id: str, updated_persona: Persona):
        """Update an existing persona"""
        personas = self.get_all()
        for i, p in enumerate(personas):
            if p.id == persona_id:
                personas[i] = updated_persona   
                self._save_all(personas)
                return updated_persona
        raise LLMClientError(f"Persona {persona_id} not found")
    
    def delete(self, persona_id: str):
        """Delete a persona by ID"""
        personas = self.get_all()
        for i, p in enumerate(personas):
            if p.id == persona_id:
                del personas[i]
                self._save_all(personas)
                return p
        raise LLMClientError(f"Persona {persona_id} not found")



