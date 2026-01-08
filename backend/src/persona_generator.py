"""
AI-powered persona generation using GPT-4.
Generates diverse, realistic personas for Munich city services testing.
"""
import json
import random
from typing import Optional
from difflib import SequenceMatcher
from src.models import (
    Persona, Demographics, PersonalityInfo, TechnologyProfile,
    ValuesAndGoals, BehavioralProfile
)
from src.llm_providers.factory import LLMProviderFactory
from src.persona_manager import PersonaManager


# Munich-specific context for persona generation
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
# DEDUPLICATION UTILITIES
# ============================================================================

def calculate_similarity(persona1: Persona, persona2: Persona) -> float:
    """
    Calculate similarity score between two personas (0.0 to 1.0).
    Considers name, demographics, and system prompt.
    """
    # Compare names (excluding suffixes after " - ")
    name1 = persona1.name.split(" - ")[0].lower()
    name2 = persona2.name.split(" - ")[0].lower()
    name_similarity = SequenceMatcher(None, name1, name2).ratio()

    # Compare occupations
    occ1 = (persona1.demographics.occupation or "").lower()
    occ2 = (persona2.demographics.occupation or "").lower()
    occupation_similarity = SequenceMatcher(None, occ1, occ2).ratio()

    # Compare age ranges
    age1 = persona1.demographics.age_range or ""
    age2 = persona2.demographics.age_range or ""
    age_similarity = 1.0 if age1 == age2 else 0.0

    # Compare system prompts
    prompt_similarity = SequenceMatcher(
        None,
        persona1.system_prompt.lower(),
        persona2.system_prompt.lower()
    ).ratio()

    # Weighted average (system prompt is most important)
    similarity = (
        name_similarity * 0.2 +
        occupation_similarity * 0.2 +
        age_similarity * 0.1 +
        prompt_similarity * 0.5
    )

    return similarity


def is_duplicate(
    new_persona: Persona,
    existing_personas: list[Persona],
    threshold: float = 0.85
) -> tuple[bool, Optional[str]]:
    """
    Check if a persona is too similar to existing personas.

    Returns:
        (is_duplicate, similar_persona_name)
    """
    for existing in existing_personas:
        similarity = calculate_similarity(new_persona, existing)
        if similarity >= threshold:
            return True, existing.name

    return False, None


def check_uniqueness(persona: Persona, threshold: float = 0.85) -> tuple[bool, Optional[str]]:
    """
    Check if a persona is unique compared to database personas.

    Returns:
        (is_unique, duplicate_name)
    """
    manager = PersonaManager()
    existing_personas = manager.get_all()

    duplicate, similar_name = is_duplicate(persona, existing_personas, threshold)
    return not duplicate, similar_name


# ============================================================================
# PERSONA GENERATION PROMPTS
# ============================================================================

GENERATION_PROMPT_TEMPLATE = """You are an expert in creating realistic user personas for UX research and service design.

Generate a detailed persona for a Munich resident who would use city digital services.

Context: {munich_context}

Requirements:
- Create a realistic, unique individual (not a stereotype)
- Include specific details that make the persona feel authentic
- Focus on their relationship with digital services and city bureaucracy
- Consider Munich's cultural and demographic diversity
- The persona should be distinct from existing personas

Constraints (optional):
{constraints}

Generate the persona with these exact fields in valid JSON format:

{{
  "name": "FirstName - Brief descriptor (e.g., 'Anna - Young Entrepreneur')",
  "demographics": {{
    "age_range": "age range (e.g., 25-35, 45-55)",
    "occupation": "specific job title",
    "education": "education level"
  }},
  "personality": {{
    "traits": ["trait1", "trait2", "trait3", "trait4"],
    "communication_style": "how they communicate (e.g., Direct, Formal, Casual)",
    "decision_making_style": "how they make decisions (e.g., Analytical, Intuitive, Deliberate)"
  }},
  "technology": {{
    "tech_savviness": "skill level (e.g., Tech-savvy, Moderate, Beginner, Advanced)",
    "preferred_devices": ["device1", "device2"]
  }},
  "values_and_goals": {{
    "background": "2-3 sentence background story that explains who they are and why they interact with city services",
    "values": ["value1", "value2", "value3"],
    "goals": ["goal1", "goal2", "goal3"],
    "frustrations": ["frustration1", "frustration2", "frustration3"]
  }},
  "behavior": {{
    "usage_frequency": "how often they use digital services (e.g., Daily, Weekly, Rarely)",
    "attention_span": "typical focus duration (e.g., Short, Medium, Long)",
    "risk_tolerance": "comfort with new things (e.g., Early adopter, Cautious, Risk-averse)"
  }},
  "system_prompt": "A 2-3 sentence prompt describing the persona's attitude, behaviors, and communication style when interacting with city services. Written in second person (You are...)"
}}

IMPORTANT: Return ONLY the raw JSON object, no markdown formatting, no code blocks, no explanations.
"""


def generate_constraints_text(
    age_range: Optional[str] = None,
    occupation: Optional[str] = None,
    tech_savviness: Optional[str] = None
) -> str:
    """Generate constraints text for the prompt."""
    constraints = []

    if age_range:
        constraints.append(f"- Age range: {age_range}")
    if occupation:
        constraints.append(f"- Occupation: {occupation}")
    if tech_savviness:
        constraints.append(f"- Tech savviness: {tech_savviness}")

    if not constraints:
        return "None - Generate freely based on Munich demographics"

    return "\n".join(constraints)


def parse_persona_json(json_str: str) -> dict:
    """Parse and validate JSON response from GPT."""
    # Try to extract JSON from potential markdown code blocks
    json_str = json_str.strip()

    if json_str.startswith("```"):
        # Remove markdown code blocks
        lines = json_str.split("\n")
        json_str = "\n".join(lines[1:-1]) if len(lines) > 2 else json_str

    # Remove any leading/trailing whitespace
    json_str = json_str.strip()

    # Parse JSON
    return json.loads(json_str)


def generate_persona(
    provider: str = "openai",
    model: str = "gpt-4",
    temperature: float = 0.9,
    age_range: Optional[str] = None,
    occupation: Optional[str] = None,
    tech_savviness: Optional[str] = None,
    max_retries: int = 3,
    similarity_threshold: float = 0.85
) -> Persona:
    """
    Generate a single persona using GPT-4 with deduplication.

    Args:
        provider: LLM provider to use (default: openai)
        model: Model to use (default: gpt-4)
        temperature: Creativity level (0.7-1.0 recommended)
        age_range: Optional age range constraint
        occupation: Optional occupation constraint
        tech_savviness: Optional tech skill constraint
        max_retries: Maximum retries if duplicate is generated
        similarity_threshold: Threshold for duplicate detection (0.85 = 85% similar)

    Returns:
        Generated Persona object

    Raises:
        Exception if generation fails or max retries reached
    """
    # Build prompt
    constraints = generate_constraints_text(age_range, occupation, tech_savviness)
    prompt = GENERATION_PROMPT_TEMPLATE.format(
        munich_context=MUNICH_CONTEXT,
        constraints=constraints
    )

    # Try generating unique persona with retries
    for attempt in range(max_retries):
        # Call LLM
        llm = LLMProviderFactory.create(provider, model, temperature=temperature)
        response = llm.chat([{"role": "user", "content": prompt}])

        # Parse response
        persona_data = parse_persona_json(response)

        # Generate unique ID
        name_parts = persona_data["name"].split(" - ")[0].lower().split()
        occupation_parts = persona_data["demographics"]["occupation"].lower().split()[:2]
        random_suffix = random.randint(1000, 9999)
        persona_id = f"{'_'.join(name_parts[:2])}_{occupation_parts[0]}_{random_suffix}"

        # Create Persona object
        persona = Persona(
            id=persona_id,
            name=persona_data["name"],
            system_prompt=persona_data["system_prompt"],
            temperature_offset=random.uniform(-0.1, 0.1),  # Slight variation
            demographics=Demographics(**persona_data["demographics"]),
            personality=PersonalityInfo(**persona_data["personality"]),
            technology=TechnologyProfile(**persona_data["technology"]),
            values_and_goals=ValuesAndGoals(**persona_data["values_and_goals"]),
            behavior=BehavioralProfile(**persona_data["behavior"])
        )

        # Check for duplicates
        is_unique, duplicate_name = check_uniqueness(persona, similarity_threshold)

        if is_unique:
            return persona

        print(f"Attempt {attempt + 1}: Generated persona too similar to '{duplicate_name}', retrying...")

    # If we get here, all retries failed
    raise Exception(f"Failed to generate unique persona after {max_retries} attempts")


def generate_batch(
    count: int,
    provider: str = "openai",
    model: str = "gpt-4",
    diverse: bool = True
) -> list[Persona]:
    """
    Generate multiple personas with diversity.

    Args:
        count: Number of personas to generate
        provider: LLM provider
        model: Model to use
        diverse: If True, vary constraints for diversity

    Returns:
        List of generated personas
    """
    personas = []

    # Define diversity dimensions
    age_ranges = ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"]
    tech_levels = ["Beginner", "Moderate", "Tech-savvy", "Advanced"]
    occupation_sectors = [
        "Engineering", "Healthcare", "Education", "Finance", "IT",
        "Retail", "Hospitality", "Government", "Arts", "Transportation"
    ]

    for i in range(count):
        # Apply constraints for diversity if requested
        age_constraint = random.choice(age_ranges) if diverse and i % 3 == 0 else None
        tech_constraint = random.choice(tech_levels) if diverse and i % 3 == 1 else None
        occupation_constraint = random.choice(occupation_sectors) if diverse and i % 4 == 0 else None

        try:
            persona = generate_persona(
                provider=provider,
                model=model,
                temperature=0.9,
                age_range=age_constraint,
                occupation=occupation_constraint,
                tech_savviness=tech_constraint
            )
            personas.append(persona)
            print(f"Generated {i + 1}/{count}: {persona.name}")
        except Exception as e:
            print(f"Failed to generate persona {i + 1}: {e}")
            continue

    return personas
