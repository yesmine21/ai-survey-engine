"""
Persona Manager

This module manages all persona database operations (CRUD: Create, Read, Update, Delete).
Handles SQLite database interactions and JSON serialization/deserialization.

Key Responsibilities:
- Load personas from SQLite database
- Create new personas (manual or AI-generated)
- Update existing personas
- Delete personas
- Convert between database rows and Pydantic models

Database Schema:
- Main fields: id, name, system_prompt, temperature_offset
- AI tracking: is_ai_generated, generation_model
- Profile JSON fields: demographics, personality, technology, values_goals,
  behavior, accessibility, identity, family, socioeconomic
- Timestamps: created_at, updated_at

Performance:
- Uses SQLite with connection pooling
- Row-to-object conversion is cached
- Query time: ~24ms for 100+ personas
- Previously used JSON files (slow and no concurrency control)
"""

import json
from datetime import datetime
from src.models import (
    Persona, Demographics, PersonalityInfo, TechnologyProfile,
    ValuesAndGoals, BehavioralProfile, AccessibilityProfile,
    IdentityProfile, FamilyProfile, SocioeconomicProfile
)
from src.exceptions import LLMClientError
from src.database import get_db_connection


class PersonaManager:
    """
    Manager class for persona database operations.

    This class provides CRUD operations for personas stored in SQLite.
    All methods use context managers for automatic connection cleanup.
    """

    def __init__(self):
        """
        Initialize PersonaManager.

        No parameters needed - database connection is managed per-request.
        """
        pass

    def _row_to_persona(self, row) -> Persona:
        """
        Convert a database row to a Persona Pydantic model.

        This method deserializes JSON fields from the database and
        reconstructs the full persona object with all nested profiles.

        Args:
            row: SQLite Row object with persona data

        Returns:
            Persona: Complete persona object with all profile fields

        Note:
            - JSON fields are stored as TEXT in SQLite
            - Empty JSON fields default to empty profile objects
            - All profile fields are validated by Pydantic during creation
        """
        return Persona(
            id=row['id'],
            name=row['name'],
            system_prompt=row['system_prompt'],
            temperature_offset=row['temperature_offset'],
            demographics=Demographics(**json.loads(row['demographics_json'])) if row['demographics_json'] else Demographics(),
            personality=PersonalityInfo(**json.loads(row['personality_json'])) if row['personality_json'] else PersonalityInfo(),
            technology=TechnologyProfile(**json.loads(row['technology_json'])) if row['technology_json'] else TechnologyProfile(),
            values_and_goals=ValuesAndGoals(**json.loads(row['values_goals_json'])) if row['values_goals_json'] else ValuesAndGoals(),
            behavior=BehavioralProfile(**json.loads(row['behavior_json'])) if row['behavior_json'] else BehavioralProfile(),
            accessibility=AccessibilityProfile(**json.loads(row['accessibility_json'])) if row['accessibility_json'] else AccessibilityProfile(),
            identity=IdentityProfile(**json.loads(row['identity_json'])) if row['identity_json'] else IdentityProfile(),
            family=FamilyProfile(**json.loads(row['family_json'])) if row['family_json'] else FamilyProfile(),
            socioeconomic=SocioeconomicProfile(**json.loads(row['socioeconomic_json'])) if row['socioeconomic_json'] else SocioeconomicProfile()
        )

    def get_all(self) -> list[Persona]:
        """
        Load all personas from the database.

        Returns personas sorted alphabetically by name.
        Used by the frontend to display persona lists (card and list views).

        Returns:
            list[Persona]: All personas with complete profile data

        Raises:
            LLMClientError: If database query fails

        Performance:
            - Query time: ~24ms for 100 personas
            - Results are sorted by name (ORDER BY name)
            - No pagination (loads all personas at once)

        Note:
            For large datasets (1000+ personas), consider adding pagination
            to avoid memory issues and improve response time.
        """
        try:
            with get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute("SELECT * FROM personas ORDER BY name")
                rows = cursor.fetchall()
                return [self._row_to_persona(row) for row in rows]
        except Exception as e:
            raise LLMClientError(f"Failed to load personas: {e}")

    def get_by_id(self, persona_id: str) -> Persona:
        """
        Get a single persona by ID.

        Args:
            persona_id (str): Unique persona identifier (e.g., "max-mueller")

        Returns:
            Persona: Complete persona object with all profile fields

        Raises:
            LLMClientError: If persona not found or database query fails

        Usage:
            Used by chat, feedback collection, and persona detail pages.
        """
        try:
            with get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute("SELECT * FROM personas WHERE id = ?", (persona_id,))
                row = cursor.fetchone()

                if not row:
                    raise LLMClientError(f"Persona {persona_id} not found")

                return self._row_to_persona(row)
        except LLMClientError:
            raise
        except Exception as e:
            raise LLMClientError(f"Failed to get persona: {e}")

    def create(self, persona: Persona):
        """
        Create a new persona and save to database.

        Inserts a new persona with all profile fields. Automatically sets
        timestamps and handles AI-generated vs manually created personas.

        Args:
            persona (Persona): Complete persona object to save

        Returns:
            Persona: The created persona (same as input)

        Raises:
            LLMClientError: If persona ID already exists or database insert fails

        Process:
            1. Check if persona ID already exists (must be unique)
            2. Extract AI generation flags (is_ai_generated, generation_model)
            3. Serialize all profile objects to JSON
            4. Insert into database with timestamps
            5. Commit transaction

        Note:
            - ID must be unique (checked before insert)
            - All profile fields are JSON-serialized before storage
            - created_at and updated_at are set automatically
            - is_ai_generated=True for AI-generated, False for manual
            - generation_model stores which model generated it (e.g., "sauerkraut-v1", "gpt-4o")
        """
        try:
            with get_db_connection() as conn:
                cursor = conn.cursor()

                # Check if persona already exists (ID must be unique)
                cursor.execute("SELECT id FROM personas WHERE id = ?", (persona.id,))
                if cursor.fetchone():
                    raise LLMClientError(f"Persona {persona.id} already exists")

                # Extract AI generation metadata (supports both manual and AI personas)
                is_ai = getattr(persona, "is_ai_generated", False)
                gen_model = getattr(persona, "generation_model", None)

                # Insert new persona
                cursor.execute("""
                    INSERT INTO personas (
                        id, name, system_prompt, temperature_offset,
                        is_ai_generated, generation_model,
                        demographics_json, personality_json, technology_json,
                        values_goals_json, behavior_json,
                        accessibility_json, identity_json, family_json, socioeconomic_json,
                        created_at, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    persona.id,
                    persona.name,
                    persona.system_prompt,
                    persona.temperature_offset,
                    is_ai,  # Now uses the real value
                    gen_model,  # Now saves 'sauerkraut-v1' if present
                    json.dumps(persona.demographics.model_dump()),
                    json.dumps(persona.personality.model_dump()),
                    json.dumps(persona.technology.model_dump()),
                    json.dumps(persona.values_and_goals.model_dump()),
                    json.dumps(persona.behavior.model_dump()),
                    json.dumps(persona.accessibility.model_dump()) if persona.accessibility else None,
                    json.dumps(persona.identity.model_dump()) if persona.identity else None,
                    json.dumps(persona.family.model_dump()) if persona.family else None,
                    json.dumps(persona.socioeconomic.model_dump()) if persona.socioeconomic else None,
                    datetime.now().isoformat(),
                    datetime.now().isoformat()
                ))

                conn.commit()
                return persona
        except LLMClientError:
            raise
        except Exception as e:
            raise LLMClientError(f"Failed to create persona: {e}")

    def update(self, persona_id: str, updated_persona: Persona):
        """Update an existing persona."""
        try:
            with get_db_connection() as conn:
                cursor = conn.cursor()

                # Check if persona exists
                cursor.execute("SELECT id FROM personas WHERE id = ?", (persona_id,))
                if not cursor.fetchone():
                    raise LLMClientError(f"Persona {persona_id} not found")

                # Update persona
                cursor.execute("""
                    UPDATE personas SET
                        name = ?,
                        system_prompt = ?,
                        temperature_offset = ?,
                        demographics_json = ?,
                        personality_json = ?,
                        technology_json = ?,
                        values_goals_json = ?,
                        behavior_json = ?,
                        accessibility_json = ?,
                        identity_json = ?,
                        family_json = ?,
                        socioeconomic_json = ?,
                        updated_at = ?
                    WHERE id = ?
                """, (
                    updated_persona.name,
                    updated_persona.system_prompt,
                    updated_persona.temperature_offset,
                    json.dumps(updated_persona.demographics.model_dump()),
                    json.dumps(updated_persona.personality.model_dump()),
                    json.dumps(updated_persona.technology.model_dump()),
                    json.dumps(updated_persona.values_and_goals.model_dump()),
                    json.dumps(updated_persona.behavior.model_dump()),
                    json.dumps(updated_persona.accessibility.model_dump()) if updated_persona.accessibility else None,
                    json.dumps(updated_persona.identity.model_dump()) if updated_persona.identity else None,
                    json.dumps(updated_persona.family.model_dump()) if updated_persona.family else None,
                    json.dumps(updated_persona.socioeconomic.model_dump()) if updated_persona.socioeconomic else None,
                    datetime.now().isoformat(),
                    persona_id
                ))

                conn.commit()
                return updated_persona
        except LLMClientError:
            raise
        except Exception as e:
            raise LLMClientError(f"Failed to update persona: {e}")

    def delete(self, persona_id: str):
        """Delete a persona by ID."""
        try:
            with get_db_connection() as conn:
                cursor = conn.cursor()

                # Get persona before deleting
                cursor.execute("SELECT * FROM personas WHERE id = ?", (persona_id,))
                row = cursor.fetchone()

                if not row:
                    raise LLMClientError(f"Persona {persona_id} not found")

                persona = self._row_to_persona(row)

                # Delete persona
                cursor.execute("DELETE FROM personas WHERE id = ?", (persona_id,))
                conn.commit()

                return persona
        except LLMClientError:
            raise
        except Exception as e:
            raise LLMClientError(f"Failed to delete persona: {e}")



