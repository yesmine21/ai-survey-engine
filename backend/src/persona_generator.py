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
# Import both providers
from src.llm_providers.modal_client import ModalProvider
from src.llm_providers.openai_provider import OpenAIProvider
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
    ethnicity: Optional[str] = None,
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
    if ethnicity: constraints.append(f"- Ethnicity: {ethnicity}")
    if sexual_orientation: constraints.append(f"- Sexual orientation: {sexual_orientation}")
    if gender_identity: constraints.append(f"- Gender identity: {gender_identity}")

    constraint_str = "\n".join(constraints) if constraints else "No specific constraints."

    # 3. Initialize the appropriate provider
    if provider.lower() == "openai":
        client = OpenAIProvider(model=model)
    else:  # Default to modal/sauerkraut
        client = ModalProvider(model=model)

    for attempt in range(max_retries):
        try:
            # 2. Build the Prompt with dynamic diversity instructions
            diversity_note = (
                "CRITICAL: Use DIVERSE names reflecting Munich's multicultural population. "
                "Munich has large Turkish, Greek, Italian, Balkan, Middle Eastern, Asian, and Eastern European communities. "
                "Mix of backgrounds:\n"
                "- German names: Schmidt, Weber, Wagner, Müller, Becker, Fischer\n"
                "- Turkish names: Yılmaz, Öztürk, Demir, Kaya, Çelik, Arslan, Aydın\n"
                "- Greek names: Papadopoulos, Dimitriou, Georgiou, Konstantinou\n"
                "- Italian names: Rossi, Bianchi, Romano, Colombo, Ricci\n"
                "- Balkan names: Petrović, Jovanović, Stojanović, Kovačević\n"
                "- Middle Eastern: Hassan, Ahmed, Ali, Khalil, Mansour, Nasser\n"
                "- Eastern European: Kowalski, Novak, Ivanov, Popescu\n"
                "- Asian: Chen, Wang, Patel, Kumar, Nguyen, Kim\n"
                "Choose a name that matches the persona's background and context."
            )

            if rejected_names:
                diversity_note += f"\n\nDO NOT use these names (already tried): {', '.join(rejected_names)}"

            # Add randomized diversity prompts to break patterns
            diversity_examples = [
                "Create someone with unexpected hobbies and interests that contrast with stereotypes.",
                "Think of a person whose background is complex - maybe an immigrant, career changer, or someone with unique life experiences.",
                "Consider disabilities, neurodiversity, or unique perspectives that make this person stand out.",
                "Create someone whose values and frustrations are specific and realistic, not generic.",
                "Imagine someone with contradictory traits - like a tech-savvy elderly person or a risk-averse entrepreneur.",
                "Think about real Munich residents - students, expats, blue-collar workers, artists, retirees with varied backgrounds."
            ]
            random_prompt = random.choice(diversity_examples)

            # Randomize trait emphasis
            trait_examples = random.sample([
                "introverted", "extroverted", "analytical", "creative", "pragmatic", "idealistic",
                "patient", "impatient", "detail-oriented", "big-picture thinker", "spontaneous",
                "methodical", "skeptical", "trusting", "independent", "collaborative"
            ], 3)

            prompt = (
                f"Create a detailed, realistic user persona for a Munich city services app.\n"
                f"Context: {MUNICH_CONTEXT}\n"
                f"Requirements:\n{constraint_str}\n\n"
                f"{diversity_note}\n\n"
                f"DIVERSITY INSTRUCTION: {random_prompt}\n"
                f"Consider these personality dimensions: {', '.join(trait_examples)}\n\n"
                "IMPORTANT: BE CREATIVE AND AVOID STEREOTYPES.\n"
                "- Occupations: Consider diverse fields (arts, trades, tech, healthcare, service industry, academia, freelance, retired, unemployed, student)\n"
                "- Education: Range from basic to PhD, vocational training, self-taught, international degrees\n"
                "- Traits: Mix of 3-5 specific personality traits (avoid generic ones like 'friendly' or 'nice')\n"
                "- Values: Deeply personal values, not just 'family' and 'honesty' - be specific!\n"
                "- Frustrations: Real, concrete frustrations with city services (long wait times, confusing forms, lack of translation, etc.)\n"
                "- Ethnicity: Choose from Munich's diverse population: German, Turkish-German, Greek, Italian, Balkan (Serbian/Croatian), "
                "Middle Eastern (Arab/Persian), Asian (Chinese/Indian/Vietnamese/Korean), Eastern European (Polish/Romanian/Russian), Mixed heritage, or other. "
                "Ensure the NAME matches the ethnicity.\n\n"
                "Generate a JSON object with: name, system_prompt, age_range, occupation, "
                "education, tech_savviness, traits (list of 3-5 specific traits), values (list of 3-4 specific values), "
                "frustrations (list of 2-3 concrete frustrations), "
                "sexual_orientation, gender_identity, ethnicity, household_type, employment_status, housing_situation, income_level."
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
                    gender_identity=data.get("gender_identity"),
                    ethnicity=data.get("ethnicity")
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

    # Expanded diversity options
    age_ranges = ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"]
    tech_levels = ["Beginner", "Intermediate", "Advanced"]

    # Much more diverse occupation pool
    occupations = [
        # Tech & Engineering
        "Software Engineer", "Data Analyst", "UX Designer", "IT Support Specialist",
        # Healthcare
        "Nurse", "Doctor", "Physical Therapist", "Medical Receptionist",
        # Education
        "Teacher", "University Professor", "Kindergarten Educator", "Librarian",
        # Business & Finance
        "Accountant", "Marketing Manager", "Sales Representative", "Entrepreneur",
        # Arts & Creative
        "Graphic Designer", "Musician", "Photographer", "Writer",
        # Trades & Services
        "Electrician", "Plumber", "Chef", "Hair Stylist", "Shop Owner",
        # Public & Social
        "Social Worker", "Police Officer", "Firefighter", "Postal Worker",
        # Other
        "Student", "Freelancer", "Retired", "Unemployed (job seeking)", "Stay-at-home Parent"
    ]

    # Additional constraint options for more variety
    sexual_orientations = ["Heterosexual", "Gay", "Lesbian", "Bisexual", "Pansexual", "Asexual", "Queer", None, None, None]  # More likely to be None
    gender_identities = ["Male", "Female", "Non-binary", "Transgender", "Genderfluid", None, None, None, None, None]  # More likely to be None

    # Track generated names in this batch
    generated_names = set()

    for i in range(count):
        if diverse:
            # Mix of constrained and unconstrained to encourage variety
            use_constraints = random.random() > 0.3  # 70% chance to use constraints

            age = random.choice(age_ranges) if use_constraints else None
            tech = random.choice(tech_levels) if use_constraints and random.random() > 0.5 else None
            job = random.choice(occupations) if use_constraints and random.random() > 0.4 else None
            orientation = random.choice(sexual_orientations) if random.random() > 0.7 else None
            gender = random.choice(gender_identities) if random.random() > 0.7 else None
        else:
            age = tech = job = orientation = gender = None

        try:
            p = generate_persona(
                age_range=age,
                tech_savviness=tech,
                occupation=job,
                sexual_orientation=orientation,
                gender_identity=gender
            )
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