"""
AI-powered persona generation using your custom hosted model (Sauerkraut).
This replaces the old OpenAI implementation.
"""
import json
import random
from typing import Optional
from difflib import SequenceMatcher
from src.models import (
    Persona, Demographics, PersonalityInfo, TechnologyProfile,
    ValuesAndGoals, BehavioralProfile, AccessibilityProfile,
    IdentityProfile, FamilyProfile, SocioeconomicProfile
)
# SWITCH: Use your custom Modal client
from src.llm_providers.modal_client import ModalProvider
from src.persona_manager import PersonaManager

# Munich-specific context (Kept same as before)
MUNICH_CONTEXT = """
Munich (München) is the capital of Bavaria, Germany:
- Population: 1.5 million (metropolitan area: 6 million)
- Known for: Technology hub, automotive industry, culture, Oktoberfest
- Language: German (with some English-speaking residents and expats)
- Demographics: Mix of native Germans, EU expats, international professionals
- Common occupations: Engineering, IT, finance, healthcare, education, tourism
- City services: Building permits, parking permits, childcare registration, business licenses
"""

# ============================================================================
# DEDUPLICATION UTILITIES (Unchanged)
# ============================================================================

def calculate_similarity(persona1: Persona, persona2: Persona) -> float:
    """Calculate similarity score between two personas."""
    name1 = persona1.name.split(" - ")[0].lower()
    name2 = persona2.name.split(" - ")[0].lower()
    name_similarity = SequenceMatcher(None, name1, name2).ratio()

    occ1 = (persona1.demographics.occupation or "").lower()
    occ2 = (persona2.demographics.occupation or "").lower()
    occupation_similarity = SequenceMatcher(None, occ1, occ2).ratio()

    age1 = persona1.demographics.age_range or ""
    age2 = persona2.demographics.age_range or ""
    age_similarity = 1.0 if age1 == age2 else 0.0

    prompt_similarity = SequenceMatcher(
        None,
        persona1.system_prompt.lower(),
        persona2.system_prompt.lower()
    ).ratio()

    return (
        name_similarity * 0.2 +
        occupation_similarity * 0.2 +
        age_similarity * 0.1 +
        prompt_similarity * 0.5
    )

def is_duplicate(new_persona: Persona, existing_personas: list[Persona], threshold: float = 0.85):
    # Only check for exact name matches now (relaxed from similarity check)
    new_name = new_persona.name.lower().strip()
    for existing in existing_personas:
        existing_name = existing.name.lower().strip()
        if new_name == existing_name:
            return True, existing.name
    return False, None

def check_uniqueness(persona: Persona, threshold: float = 0.85):
    manager = PersonaManager()
    existing_personas = manager.get_all()
    duplicate, similar_name = is_duplicate(persona, existing_personas, threshold)
    return not duplicate, similar_name

# ============================================================================
# NEW GENERATION LOGIC (Modal / Sauerkraut)
# ============================================================================

def generate_persona(
    provider: str = "modal", # Default is now your model
    model: str = "sauerkraut",
    temperature: float = 0.9,
    age_range: Optional[str] = None,
    occupation: Optional[str] = None,
    tech_savviness: Optional[str] = None,
    sexual_orientation: Optional[str] = None,
    gender_identity: Optional[str] = None,
    max_retries: int = 7,  # Reduced from 10 - we're less strict now
    similarity_threshold: float = 0.85
) -> Optional[Persona]:
    """
    Generates a single persona using the hosted Modal model.
    """
    # Get existing personas to avoid name collisions
    manager = PersonaManager()
    existing_personas = manager.get_all()
    existing_names = [p.name.lower().strip() for p in existing_personas]

    # Track rejected names in this generation session
    rejected_names = []

    # 1. Construct constraints for the prompt
    constraints = []
    if age_range: constraints.append(f"- Age range: {age_range}")
    if occupation: constraints.append(f"- Occupation: {occupation}")
    if tech_savviness: constraints.append(f"- Tech savviness: {tech_savviness}")
    if sexual_orientation: constraints.append(f"- Sexual orientation: {sexual_orientation}")
    if gender_identity: constraints.append(f"- Gender identity: {gender_identity}")

    constraint_str = "\n".join(constraints) if constraints else "No specific constraints."

    # 3. Use your Modal Client
    client = ModalProvider()

    for attempt in range(max_retries):
        try:
            # 2. Build the Prompt with dynamic diversity instructions
            diversity_note = (
                "CRITICAL: Use DIVERSE and UNIQUE German names. "
                "Common surnames to use: Schmidt, Weber, Wagner, Becker, Schulz, Hoffmann, "
                "Koch, Richter, Klein, Wolf, Schröder, Neumann, Schwarz, Zimmermann, Braun, "
                "Krüger, Hofmann, Hartmann, Lange, Schmitt, Werner, Krause, Meier, Lehmann, "
                "Huber, Mayer, Herrmann, Walter, König, Bauer, Peters."
            )

            if rejected_names:
                diversity_note += f"\n\nDO NOT use these names (already tried): {', '.join(rejected_names)}"

            prompt = (
                f"Create a detailed, realistic user persona for a Munich city services app.\n"
                f"Context: {MUNICH_CONTEXT}\n"
                f"Requirements:\n{constraint_str}\n\n"
                f"{diversity_note}\n\n"
                "Generate a JSON object with: name, system_prompt, age_range, occupation, "
                "education, tech_savviness, traits (list), values (list), frustrations (list), "
                "sexual_orientation, gender_identity, household_type, employment_status, housing_situation, income_level."
            )

            print(f"🧬 [Generator] Requesting persona from Sauerkraut (Attempt {attempt+1})...")

            # This calls the method we added to modal_client.py
            # It returns a Python Dictionary (already parsed from JSON)
            data = client.generate_persona_data(prompt)

            # 4. Create the Persona Object
            # Generate a random ID since the model doesn't provide one
            safe_name = data.get("name", "unknown").split(" - ")[0].lower().replace(" ", "_")
            random_id = f"gen_{safe_name}_{random.randint(1000, 9999)}"

            # Debug: Check what we got from Modal
            print(f"🔍 Received from Modal:")
            print(f"  - sexual_orientation: {data.get('sexual_orientation')}")
            print(f"  - gender_identity: {data.get('gender_identity')}")
            print(f"  - household_type: {data.get('household_type')}")
            print(f"  - employment_status: {data.get('employment_status')}")
            print(f"  - housing_situation: {data.get('housing_situation')}")
            print(f"  - income_level: {data.get('income_level')}")

            new_persona = Persona(
                id=random_id,
                name=data.get("name", "Unknown Persona"),
                system_prompt=data.get("system_prompt", "You are a Munich resident."),
                temperature_offset=random.uniform(-0.1, 0.1),

                demographics=Demographics(
                    age_range=data.get("age_range", age_range),
                    occupation=data.get("occupation", occupation),
                    education=data.get("education", "Unknown")
                ),
                personality=PersonalityInfo(
                    traits=data.get("traits", []),
                    communication_style="Direct", # Defaulting as model might not return this
                    decision_making_style="Rational"
                ),
                technology=TechnologyProfile(
                    tech_savviness=data.get("tech_savviness", tech_savviness or "Medium"),
                    preferred_devices=["Smartphone"] # Default
                ),
                values_and_goals=ValuesAndGoals(
                    values=data.get("values", []),
                    goals=["Efficient interactions"],
                    frustrations=data.get("frustrations", [])
                ),
                behavior=BehavioralProfile(
                    usage_frequency="Weekly",
                    attention_span="Medium",
                    risk_tolerance="Medium"
                ),
                accessibility=AccessibilityProfile(
                    accessibility_needs=data.get("accessibility_needs", "None"),
                    assistive_technology=data.get("assistive_technology", "None")
                ),
                identity=IdentityProfile(
                    sexual_orientation=data.get("sexual_orientation"),
                    gender_identity=data.get("gender_identity")
                ),
                family=FamilyProfile(
                    household_type=data.get("household_type"),
                    dependents=data.get("dependents")
                ),
                socioeconomic=SocioeconomicProfile(
                    employment_status=data.get("employment_status"),
                    housing_situation=data.get("housing_situation"),
                    income_level=data.get("income_level")
                )
            )

            # 5. Check for exact name duplicates
            new_name = new_persona.name.lower().strip()
            if new_name in existing_names:
                print(f"⚠️ Duplicate name detected: '{new_persona.name}' - retrying...")
                rejected_names.append(new_persona.name)
                continue  # Retry with a different name

            # Name is unique - accept the persona
            print(f"✅ Generated unique persona: {new_persona.name}")
            return new_persona

        except Exception as e:
            print(f"❌ Generation failed: {e}")
            continue

    raise Exception(f"Failed to generate unique persona after {max_retries} attempts. Try adjusting constraints or try again.")

def generate_batch(count: int, diverse: bool = True) -> list[Persona]:
    """Generate multiple personas using your model."""
    personas = []
    # Simplified diversity lists
    age_ranges = ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"]
    tech_levels = ["Beginner", "Moderate", "Tech-savvy", "Advanced"]
    occupations = ["Engineer", "Student", "Nurse", "Accountant", "Artist", "Shop Owner",
                   "Teacher", "Banker", "Lawyer", "Doctor", "Sales Manager", "Freelancer"]

    # Track generated names in this batch
    generated_names = set()

    for i in range(count):
        # Pick random traits if diverse=True
        age = random.choice(age_ranges) if diverse else None
        tech = random.choice(tech_levels) if diverse else None
        job = random.choice(occupations) if diverse else None

        try:
            p = generate_persona(age_range=age, tech_savviness=tech, occupation=job)
            if p:
                # Double-check no duplicates within this batch
                if p.name.lower().strip() in generated_names:
                    print(f"⚠️ Duplicate in batch: {p.name}, skipping...")
                    continue

                personas.append(p)
                generated_names.add(p.name.lower().strip())
                print(f"✅ Created {i+1}/{count}: {p.name}")
        except Exception as e:
            print(f"⚠️ Skipping failed persona: {e}")

    return personas