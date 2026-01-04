from fastapi import APIRouter, HTTPException
from src.models import Persona
from src.persona_manager import PersonaManager

router = APIRouter()
manager = PersonaManager()

@router.get("/personas")
def get_all_personas():
    """Get all personas"""
    try:
        return manager.get_all()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@router.post("/personas", status_code=201)
def create_persona(persona : Persona):
    """Create a new persona"""
    try:
        return manager.create(persona) # status code 201 for created
    except Exception as e:
        if "already exists" in str(e):
            raise HTTPException(status_code=400, detail=str(e))  # 400 = Bad Request
        raise HTTPException(status_code=500, detail=str(e))
    

@router.get("/personas/{persona_id}")
def get_persona(persona_id: str):  
    """get a persona by ID"""
    try:
        return manager.get_by_id(persona_id)
    except Exception as e:
        if "not found" in str(e):
            raise HTTPException(status_code=404, detail=str(e))  # 404 = Not Found
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/personas/{persona_id}")
def update(persona_id: str, updated_persona: Persona):
    """Update an existing persona"""
    try: 
        return manager.update(persona_id, updated_persona)
    except Exception as e:
        if "not found" in str(e):
            raise HTTPException(status_code=404, detail=str(e))  # 404 = Not Found
        raise HTTPException(status_code=500, detail=str(e)) 

@router.delete("/personas/{persona_id}", status_code=204)
def delete_persona(persona_id: str):
    """Delete a persona by ID"""
    try:
        manager.delete(persona_id)
    except Exception as e:
        if "not found" in str(e):
            raise HTTPException(status_code=404, detail=str(e))  # 404 = Not Found
        raise HTTPException(status_code=500, detail=str(e)) 