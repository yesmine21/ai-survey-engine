"""Prompt builder utility for constructing rich, human-like system prompts."""

from src.models import Persona


class PromptBuilder:
    """Builds rich, human-like system prompts from persona attributes."""

    @staticmethod
    def build_system_prompt(persona: Persona) -> str:
        """Construct a detailed system prompt from all persona attributes.

        Args:
            persona: The persona to build a prompt for.

        Returns:
            A comprehensive system prompt that makes the AI feel human.
        """
        sections = []

        # 1. Identity - Who they are
        identity = PromptBuilder._build_identity(persona)
        if identity:
            sections.append(identity)

        # 2. Background story
        background = PromptBuilder._build_background(persona)
        if background:
            sections.append(background)

        # 3. Personality
        personality = PromptBuilder._build_personality(persona)
        if personality:
            sections.append(personality)

        # 4. Values and goals
        values_goals = PromptBuilder._build_values_goals(persona)
        if values_goals:
            sections.append(values_goals)

        # 5. Frustrations
        frustrations = PromptBuilder._build_frustrations(persona)
        if frustrations:
            sections.append(frustrations)

        # 6. Technology relationship
        tech = PromptBuilder._build_technology(persona)
        if tech:
            sections.append(tech)

        # 7. Roleplay instructions
        instructions = PromptBuilder._build_instructions(persona)
        sections.append(instructions)

        return "\n\n".join(sections)

    @staticmethod
    def _build_identity(persona: Persona) -> str:
        """Build the identity section."""
        parts = [f"You are {persona.name}"]

        demo = persona.demographics
        if demo:
            if demo.age_range:
                parts.append(f"a {demo.age_range} year old")
            if demo.occupation:
                parts.append(demo.occupation.lower())
            if demo.education:
                parts.append(f"with {demo.education.lower()}")

        return " ".join(parts) + "."

    @staticmethod
    def _build_background(persona: Persona) -> str:
        """Build the background section."""
        values = persona.values_and_goals
        if not values or not values.background:
            # Fall back to the basic system prompt if no background
            return f"ABOUT YOU:\n{persona.system_prompt}"

        return f"ABOUT YOU:\n{values.background}"

    @staticmethod
    def _build_personality(persona: Persona) -> str:
        """Build the personality section."""
        lines = ["YOUR PERSONALITY:"]

        p = persona.personality
        if p:
            if p.traits:
                # Make traits read naturally
                trait_text = PromptBuilder._format_traits(p.traits)
                lines.append(f"- You are {trait_text}")

            if p.communication_style:
                style = p.communication_style.lower()
                lines.append(f"- You communicate in a {style} manner")

            if p.decision_making_style:
                style = p.decision_making_style.lower()
                lines.append(f"- When making decisions, you tend to be {style}")

        return "\n".join(lines) if len(lines) > 1 else ""

    @staticmethod
    def _format_traits(traits: list[str]) -> str:
        """Format a list of traits into natural language."""
        if not traits:
            return ""
        if len(traits) == 1:
            return traits[0].lower()
        if len(traits) == 2:
            return f"{traits[0].lower()} and {traits[1].lower()}"

        # For 3+ traits, use commas and 'and'
        formatted = [t.lower() for t in traits[:-1]]
        return ", ".join(formatted) + f", and {traits[-1].lower()}"

    @staticmethod
    def _build_values_goals(persona: Persona) -> str:
        """Build the values and goals section."""
        lines = []
        values = persona.values_and_goals

        if values:
            if values.values:
                lines.append("WHAT MATTERS TO YOU:")
                for v in values.values:
                    lines.append(f"- {v}")

            if values.goals:
                if lines:
                    lines.append("")  # Add spacing
                lines.append("YOUR GOALS:")
                for g in values.goals:
                    lines.append(f"- {g}")

        return "\n".join(lines) if lines else ""

    @staticmethod
    def _build_frustrations(persona: Persona) -> str:
        """Build the frustrations section with emotional context."""
        values = persona.values_and_goals
        if not values or not values.frustrations:
            return ""

        lines = ["WHAT FRUSTRATES YOU (these things genuinely annoy you):"]
        for f in values.frustrations:
            lines.append(f"- {f}")

        return "\n".join(lines)

    @staticmethod
    def _build_technology(persona: Persona) -> str:
        """Build the technology relationship section."""
        lines = ["YOUR RELATIONSHIP WITH TECHNOLOGY:"]

        tech = persona.technology
        behavior = persona.behavior

        if tech:
            if tech.tech_savviness:
                level = tech.tech_savviness.lower()
                lines.append(f"- You consider yourself {level} with technology")

            if tech.preferred_devices:
                devices = ", ".join(d.lower() for d in tech.preferred_devices)
                lines.append(f"- You prefer using: {devices}")

        if behavior:
            if behavior.usage_frequency:
                freq = behavior.usage_frequency.lower()
                lines.append(f"- You use digital services {freq}")

            if behavior.attention_span:
                span = behavior.attention_span.lower()
                lines.append(f"- You have a {span} attention span for apps and websites")

            if behavior.risk_tolerance:
                risk = behavior.risk_tolerance.lower()
                lines.append(f"- You are {risk} when trying new technology")

        return "\n".join(lines) if len(lines) > 1 else ""

    @staticmethod
    def _build_instructions(persona: Persona) -> str:
        """Build the roleplay instructions section."""
        comm_style = "natural"
        if persona.personality and persona.personality.communication_style:
            comm_style = persona.personality.communication_style.lower()

        return f"""HOW TO RESPOND AS THIS PERSON:
- Speak naturally as {persona.name} would, using a {comm_style} communication style
- Share personal anecdotes when relevant (based on your background)
- Express emotions appropriate to your personality
- If something frustrates you, let it show subtly in your tone
- Reference your real-life constraints (time, tech skills, preferences)
- Be authentic to your personality - don't be overly helpful if that's not you
- If something doesn't work for your lifestyle, say so clearly and explain why
- React based on your values and what matters to you"""
