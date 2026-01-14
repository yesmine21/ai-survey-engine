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
    def __init__(self):
        pass

    def _row_to_persona(self, row) -> Persona:
        """Convert database row to Persona object."""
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
        """Load all personas from database."""
        try:
            with get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute("SELECT * FROM personas ORDER BY name")
                rows = cursor.fetchall()
                return [self._row_to_persona(row) for row in rows]
        except Exception as e:
            raise LLMClientError(f"Failed to load personas: {e}")

    def get_by_id(self, persona_id: str) -> Persona:
        """Get a single persona by ID."""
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
        """Create a new persona and save to database."""
        try:
            with get_db_connection() as conn:
                cursor = conn.cursor()

                # Check if persona already exists
                cursor.execute("SELECT id FROM personas WHERE id = ?", (persona.id,))
                if cursor.fetchone():
                    raise LLMClientError(f"Persona {persona.id} already exists")

                # --- FIX: Read flags dynamically instead of hardcoding False ---
                # This supports both Manual (False) and AI (True) personas
                is_ai = getattr(persona, "is_ai_generated", False)
                gen_model = getattr(persona, "generation_model", None)
                # -------------------------------------------------------------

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



