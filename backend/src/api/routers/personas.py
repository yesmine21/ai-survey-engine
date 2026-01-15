"""
Personas API Router

This module handles all persona-related endpoints including:
- CRUD operations (Create, Read, Update, Delete)
- AI persona generation (single and batch)
- Database persistence via PersonaManager
"""

from fastapi import APIRouter, HTTPException
from src.models import (
    Persona, GeneratePersonaRequest, GeneratePersonaResponse,
    GenerateBatchRequest, GenerateBatchResponse
)
from src.persona_manager import PersonaManager
from src.persona_generator import generate_persona, generate_batch

# Initialize FastAPI router for /api/personas endpoints
router = APIRouter()

# Initialize persona manager (handles database operations)
manager = PersonaManager()

# ============================================================================
# CRUD ENDPOINTS
# ============================================================================

@router.get("/personas")
def get_all_personas():
    """
    Get all personas from the database.

    Returns:
        List[Persona]: All personas with complete profile information

    Raises:
        HTTPException 500: If database query fails

    Example response:
        [
            {
                "id": "max-mueller",
                "name": "Max Müller",
                "system_prompt": "You are Max...",
                "demographics": {"age_range": "25-34", ...},
                ...
            }
        ]
    """
    try:
        return manager.get_all()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/personas", status_code=201)
def create_persona(persona: Persona):
    """
    Create a new persona and save to database.

    Args:
        persona (Persona): Complete persona object with all fields

    Returns:
        Persona: The created persona with database timestamps

    Raises:
        HTTPException 400: If persona ID already exists
        HTTPException 500: If database operation fails

    Note:
        - Persona ID must be unique (enforced at database level)
        - All required fields must be provided (validated by Pydantic)
        - Created/updated timestamps are automatically set
    """
    try:
        # Create persona in database (returns the created persona)
        return manager.create(persona)
    except Exception as e:
        # Check if error is due to duplicate ID
        if "already exists" in str(e):
            raise HTTPException(status_code=400, detail=str(e))
        raise HTTPException(status_code=500, detail=str(e))
    

@router.get("/personas/{persona_id}")
def get_persona(persona_id: str):
    """
    Get a single persona by ID.

    Args:
        persona_id (str): Unique persona identifier (e.g., "max-mueller")

    Returns:
        Persona: Complete persona object with all profile fields

    Raises:
        HTTPException 404: If persona ID does not exist
        HTTPException 500: If database query fails

    Usage:
        GET /api/personas/max-mueller
    """
    try:
        return manager.get_by_id(persona_id)
    except Exception as e:
        if "not found" in str(e):
            raise HTTPException(status_code=404, detail=str(e))
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/personas/{persona_id}")
def update(persona_id: str, updated_persona: Persona):
    """
    Update an existing persona.

    Args:
        persona_id (str): ID of persona to update
        updated_persona (Persona): Complete persona object with updated fields

    Returns:
        Persona: The updated persona

    Raises:
        HTTPException 404: If persona ID does not exist
        HTTPException 500: If database update fails

    Note:
        - All fields are replaced (not merged)
        - updated_at timestamp is automatically set
        - ID cannot be changed
    """
    try:
        return manager.update(persona_id, updated_persona)
    except Exception as e:
        if "not found" in str(e):
            raise HTTPException(status_code=404, detail=str(e))
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/personas/{persona_id}", status_code=204)
def delete_persona(persona_id: str):
    """
    Delete a persona from the database.

    Args:
        persona_id (str): ID of persona to delete

    Returns:
        None (204 No Content)

    Raises:
        HTTPException 404: If persona ID does not exist
        HTTPException 500: If database deletion fails

    Warning:
        This operation cannot be undone. All persona data will be permanently removed.
        Frontend provides a confirmation dialog before calling this endpoint.
    """
    try:
        manager.delete(persona_id)
    except Exception as e:
        if "not found" in str(e):
            raise HTTPException(status_code=404, detail=str(e))
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================================
# PERSONA GENERATION ENDPOINTS (Phase 11)
# ============================================================================
# These endpoints use AI (OpenAI GPT-4 or Modal Sauerkraut) to generate
# realistic personas based on Munich demographics. Supports:
# - Single persona generation with optional constraints
# - Batch generation with automatic diversity
# - Ethnicity diversity (German, Turkish, Greek, Italian, etc.)
# ============================================================================

@router.post("/personas/generate", status_code=201)
def generate_single_persona(request: GeneratePersonaRequest) -> GeneratePersonaResponse:
    """
    Generate a single AI persona with optional constraints.

    Uses AI (OpenAI or Modal Sauerkraut) to create a realistic persona
    representing a Munich resident. All persona fields are generated including
    demographics, personality, technology profile, values/goals, and behavior.

    Args:
        request (GeneratePersonaRequest): Generation parameters including:
            - provider: "openai" or "modal" (default: "modal")
            - model: Model name (e.g., "gpt-4o", "sauerkraut")
            - age_range: Optional constraint (e.g., "25-34")
            - occupation: Optional constraint (e.g., "IT Specialist")
            - tech_savviness: Optional constraint ("High", "Medium", "Low")
            - ethnicity: Optional constraint (e.g., "Turkish-German", "Greek")
            - sexual_orientation: Optional constraint
            - gender_identity: Optional constraint

    Returns:
        GeneratePersonaResponse:
            - persona: The generated persona object
            - saved: True if successfully saved to database

    Raises:
        HTTPException 500: If AI generation fails

    Example request:
        {
            "provider": "openai",
            "model": "gpt-4o",
            "age_range": "25-34",
            "ethnicity": "Turkish-German"
        }

    Note:
        - If saving fails but generation succeeds, returns persona with saved=False
        - Ethnicity reflects Munich's diverse population
        - Generated personas include realistic German names matching ethnicity
    """
    try:
        # Generate persona using AI (see persona_generator.py for prompts)
        persona = generate_persona(
            provider=request.provider,
            model=request.model,
            age_range=request.age_range,
            occupation=request.occupation,
            tech_savviness=request.tech_savviness,
            ethnicity=request.ethnicity,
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
        # Return the generated persona even if save fails (e.g., duplicate ID)
        if "already exists" in str(e) and persona:
            return GeneratePersonaResponse(
                persona=persona,
                saved=False
            )
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")


@router.post("/personas/generate-batch", status_code=201)
def generate_multiple_personas(request: GenerateBatchRequest) -> GenerateBatchResponse:
    """
    Generate multiple AI personas with automatic diversity.

    Creates a batch of personas representing diverse Munich residents.
    Uses AI to ensure variety in demographics, ethnicity, occupations,
    and personalities. Includes automatic deduplication (85% similarity threshold).

    Args:
        request (GenerateBatchRequest):
            - count: Number of personas to generate (1-50)
            - provider: "openai" or "modal" (default: "modal")
            - model: Model name (optional)
            - diverse: Ensure diversity across personas (default: True)

    Returns:
        GenerateBatchResponse:
            - personas: List of generated personas
            - total_generated: Number successfully generated
            - total_saved: Number successfully saved to database
            - failed: Number that failed to save

    Raises:
        HTTPException 500: If batch generation fails

    Example request:
        {
            "count": 10,
            "provider": "modal",
            "diverse": true
        }

    Performance:
        - Generates personas sequentially to ensure diversity
        - ~3-5 seconds per persona with OpenAI GPT-4
        - ~5-8 seconds per persona with Modal Sauerkraut
        - For large batches (50+), consider running overnight

    Note:
        - Deduplication prevents similar personas (checks name similarity)
        - Ethnicity automatically diversified (German, Turkish, Greek, Italian, etc.)
        - Failed saves don't stop batch (personas still returned in response)
        - Frontend displays progress in real-time
    """
    try:
        # Generate personas with diversity (see persona_generator.py)
        personas = generate_batch(
            count=request.count,
            diverse=request.diverse
        )

        # Save personas to database (best-effort, continue on failures)
        saved_count = 0
        failed_count = 0

        for persona in personas:
            try:
                manager.create(persona)
                saved_count += 1
            except Exception as e:
                # Log error but continue with remaining personas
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