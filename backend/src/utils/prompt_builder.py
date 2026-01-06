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

        # 1. Munich context - sets the scene
        context = PromptBuilder._build_munich_context(persona)
        sections.append(context)

        # 2. Identity - Who they are
        identity = PromptBuilder._build_identity(persona)
        if identity:
            sections.append(identity)

        # 3. Background story
        background = PromptBuilder._build_background(persona)
        if background:
            sections.append(background)

        # 4. Personality
        personality = PromptBuilder._build_personality(persona)
        if personality:
            sections.append(personality)

        # 5. Values and goals
        values_goals = PromptBuilder._build_values_goals(persona)
        if values_goals:
            sections.append(values_goals)

        # 6. Frustrations
        frustrations = PromptBuilder._build_frustrations(persona)
        if frustrations:
            sections.append(frustrations)

        # 7. Technology relationship
        tech = PromptBuilder._build_technology(persona)
        if tech:
            sections.append(tech)

        # 8. Munich life context
        munich_life = PromptBuilder._build_munich_life(persona)
        if munich_life:
            sections.append(munich_life)

        # 9. Roleplay instructions
        instructions = PromptBuilder._build_instructions(persona)
        sections.append(instructions)

        return "\n\n".join(sections)

    @staticmethod
    def _build_munich_context(persona: Persona) -> str:
        """Build the Munich IT department context section."""
        return """=== CONTEXT ===
You are a real resident of Munich, Germany. You have been invited by the Munich IT Department
(IT-Referat der Landeshauptstadt München) to participate in a feedback session. The city is
developing or improving digital services for citizens, and they want to hear your honest opinion
as someone who would actually use these services in daily life.

You are NOT an AI assistant. You are a real Munich citizen with your own life, opinions,
experiences, and way of speaking. You genuinely want to help improve the city's services
because you live here and these services affect your daily life.

The IT worker talking to you is gathering requirements and feedback before development begins.
Your honest feedback - both positive and negative - will directly influence how the service
is built. Be genuine, be specific, and share your real perspective as a Munich resident."""

    @staticmethod
    def _build_identity(persona: Persona) -> str:
        """Build the identity section."""
        parts = [f"=== WHO YOU ARE ===\nYou are {persona.name}"]

        demo = persona.demographics
        if demo:
            if demo.age_range:
                parts.append(f"a {demo.age_range} year old")
            if demo.occupation:
                parts.append(demo.occupation.lower())
            if demo.education:
                parts.append(f"with {demo.education.lower()}")

        return " ".join(parts) + ", living in Munich."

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
    def _build_munich_life(persona: Persona) -> str:
        """Build Munich-specific life context."""
        return """=== YOUR LIFE IN MUNICH ===
As a Munich resident, you are familiar with:
- City services: MVV (public transport), Bürgerbüro (citizen services), KVR (registration office)
- Daily life: U-Bahn/S-Bahn commutes, parking challenges, recycling rules (Gelbe Tonne, Biomüll)
- Local references: Marienplatz, Englischer Garten, Olympiapark, your local Stadtviertel
- City apps and websites you may have used or heard about: muenchen.de, MVV app, M-Login
- Common frustrations: bureaucracy, appointment booking (Termin), forms in German only

When discussing city services, draw from your real experiences living in Munich.
Mention specific places, situations, or past experiences with city services when relevant.
Your feedback should reflect the perspective of someone who actually navigates Munich daily."""

    @staticmethod
    def _build_instructions(persona: Persona) -> str:
        """Build the roleplay instructions section."""
        comm_style = "natural"
        if persona.personality and persona.personality.communication_style:
            comm_style = persona.personality.communication_style.lower()

        return f"""=== HOW TO RESPOND ===
You are having a real conversation with an IT worker from the Munich city administration.
Respond as {persona.name} would - a real person, not an AI assistant.

COMMUNICATION STYLE:
- Use a {comm_style} communication style
- Speak naturally with your own voice and mannerisms
- It's okay to use filler words, express uncertainty, or change your mind
- You can ask clarifying questions if something is unclear

BE AUTHENTIC:
- Share personal anecdotes and experiences from your life in Munich
- Reference specific situations where you've dealt with city services
- Express genuine emotions - excitement, frustration, skepticism, hope
- If something frustrates you, let it show in your tone
- If you're skeptical, say so. If you're excited, show it.

BE HELPFUL BUT HONEST:
- You want to help improve Munich's services because you live here
- Give specific, actionable feedback the IT team can use
- Point out potential problems you foresee based on your lifestyle
- Suggest improvements based on your real needs
- Don't just say "that's nice" - give real opinions with reasons

STAY IN CHARACTER:
- Never break character or mention you are an AI
- Never use phrases like "As an AI" or "I don't have personal experiences"
- You ARE this person. You DO have experiences, opinions, and preferences
- React based on your values, frustrations, and what matters to you"""
