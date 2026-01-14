from fastapi import APIRouter, HTTPException
from src.models import (
    Persona, GeneratePersonaRequest, GeneratePersonaResponse,
    GenerateBatchRequest, GenerateBatchResponse
)
from src.persona_manager import PersonaManager
from src.persona_generator import generate_persona, generate_batch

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


# ============================================================================
# PERSONA GENERATION ENDPOINTS (Phase 11)
# ============================================================================

@router.post("/personas/generate", status_code=201)
def generate_single_persona(request: GeneratePersonaRequest) -> GeneratePersonaResponse:
    """Generate a single AI persona with optional constraints."""
    try:
        # Generate persona
        persona = generate_persona(
            provider=request.provider,
            model=request.model,
            age_range=request.age_range,
            occupation=request.occupation,
            tech_savviness=request.tech_savviness,
            sexual_orientation=request.sexual_orientation,
            gender_identity=request.gender_identity
        )

        # Save to database
        saved_persona = manager.create(persona)

        return GeneratePersonaResponse(
            persona=saved_persona,
            saved=True
        )
    except Exception as e:
        # Return the generated persona even if save fails
        if "already exists" in str(e) and persona:
            return GeneratePersonaResponse(
                persona=persona,
                saved=False
            )
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")


@router.post("/personas/generate-batch", status_code=201)
def generate_multiple_personas(request: GenerateBatchRequest) -> GenerateBatchResponse:
    """Generate multiple AI personas with diversity."""
    try:
        # Generate personas
        personas = generate_batch(
            count=request.count,
            provider=request.provider,
            model=request.model,
            diverse=request.diverse
        )

        # Save personas to database
        saved_count = 0
        failed_count = 0

        for persona in personas:
            try:
                manager.create(persona)
                saved_count += 1
            except Exception as e:
                print(f"Failed to save {persona.name}: {e}")
                failed_count += 1

        return GenerateBatchResponse(
            personas=personas,
            total_generated=len(personas),
            total_saved=saved_count,
            failed=failed_count
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch generation failed: {str(e)}") 