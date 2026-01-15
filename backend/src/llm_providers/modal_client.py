# backend/src/llm_providers/modal_client.py
import json
import modal
from .base import LLMProvider
from src.models import LLMResponse, Persona, Question
from src.exceptions import LLMClientError


class ModalProvider(LLMProvider):
    def __init__(self, model="sauerkraut", **kwargs):
        self.model = model
        print(f"🔌 [ModalClient] Connecting to cloud app: sauerkraut-survey-engine...")
        try:
            # Connect to the deployed class
            self.remote_model = modal.Cls.from_name("sauerkraut-survey-engine", "ModelServer")()
            print(f"✅ [ModalClient] Connection successful!")
        except Exception as e:
            print(f"❌ [ModalClient] Connection FAILED: {e}")
            raise LLMClientError(f"Could not connect to Modal: {e}")

    def _build_rich_profile(self, persona: Persona) -> str:
        """Helper: Extracts EVERY detail from the persona to build a 'Deep Identity'."""
        profile = [f"IDENTITY: You are {persona.name}."]
        profile.append(f"CORE TRAITS: {persona.system_prompt}")

        if persona.demographics:
            d = persona.demographics
            details = []
            if d.age_range: details.append(f"Age: {d.age_range}")
            if d.occupation: details.append(f"Job: {d.occupation}")
            if d.education: details.append(f"Education: {d.education}")
            if details:
                profile.append(f"DEMOGRAPHICS: {', '.join(details)}")

        if persona.personality:
            p = persona.personality
            if p.traits: profile.append(f"PERSONALITY: {', '.join(p.traits)}")
            if p.communication_style: profile.append(f"STYLE: {p.communication_style}")

        if persona.values_and_goals:
            vg = persona.values_and_goals
            if vg.values: profile.append(f"VALUES: {', '.join(vg.values)}")
            if vg.frustrations: profile.append(f"FRUSTRATIONS: {', '.join(vg.frustrations)}")
            if vg.background: profile.append(f"BACKGROUND: {vg.background}")

        if persona.technology and persona.technology.tech_savviness:
            profile.append(f"TECH SKILL: {persona.technology.tech_savviness}")

        return "\n".join(profile)

    # --- 1. PERSONA GENERATION (This is the missing part!) ---
    def generate_persona_data(self, prompt: str) -> dict:
        """Call the specific persona generation endpoint on the GPU."""
        try:
            # Calls the method create_persona in modal_server.py
            response_json_str = self.remote_model.create_persona.remote(prompt)

            # Try to clean common JSON issues
            if response_json_str:
                # Remove trailing commas and fix common issues
                response_json_str = response_json_str.strip()
                # Try to find the JSON object in case there's extra text
                if '{' in response_json_str and '}' in response_json_str:
                    start = response_json_str.find('{')
                    end = response_json_str.rfind('}') + 1
                    response_json_str = response_json_str[start:end]

            parsed_data = json.loads(response_json_str)
            # Debug: Print what fields we got
            print(f"📊 Generated fields: {list(parsed_data.keys())}")
            print(f"📊 New fields present: sexual_orientation={parsed_data.get('sexual_orientation')}, gender_identity={parsed_data.get('gender_identity')}, household_type={parsed_data.get('household_type')}")
            return parsed_data
        except json.JSONDecodeError as e:
            # Log the problematic JSON for debugging
            print(f"❌ JSON Parse Error: {e}")
            print(f"📄 Response (first 500 chars): {response_json_str[:500] if response_json_str else 'None'}")
            raise LLMClientError(f"Modal persona generation failed: Invalid JSON - {e}")
        except Exception as e:
            raise LLMClientError(f"Modal persona generation failed: {e}")

    # --- 2. SURVEY MODE ---
    def ask_question(self, persona: Persona, question: Question) -> LLMResponse:
        rich_profile = self._build_rich_profile(persona)
        full_prompt = (
            f"SYSTEM INSTRUCTIONS:\n{rich_profile}\n\n"
            f"TASK: You are taking a survey. Select the option that matches your profile.\n"
            f"QUESTION: {question.text}\n"
            f"OPTIONS: {json.dumps(question.options)}\n\n"
            "OUTPUT: Valid JSON with 'choice_id' and 'reasoning'."
        )
        try:
            response_json_str = self.remote_model.generate.remote(full_prompt)
            data = json.loads(response_json_str)
            return LLMResponse(choice_id=data["choice_id"], reasoning=data["reasoning"])
        except Exception as e:
            raise LLMClientError(f"Modal survey failed: {e}")

    # --- 3. CHAT MODE ---
    def get_service_feedback(self, persona, question, service_context, response_length, conversation_history=None):
        rich_profile = self._build_rich_profile(persona)

        if service_context and service_context.strip():
            scene = f"SCENE: You are evaluating '{service_context}'. Critique it based on your frustrations."
        else:
            scene = (
                "SCENE: You are having a conversation.\n\n"
                "CRITICAL INSTRUCTIONS:\n"
                "- Stay true to YOUR character - your traits, communication style, and values\n"
                "- Express genuine opinions and emotions\n"
                "- Disagree when something doesn't align with your perspective\n"
                "- Show impatience, skepticism, or frustration if that matches your personality\n"
                "- DO NOT default to being agreeable or overly polite\n"
                "- React authentically based on YOUR frustrations and personality\n"
            )

        history_str = ""
        if conversation_history:
            for msg in conversation_history:
                role = "User" if msg['role'] == "user" else "Assistant"
                history_str += f"\n{role}: {msg['content']}"

        full_prompt = (
            f"{rich_profile}\n\n{scene}\n"
            f"HISTORY:{history_str}\n"
            f"User: {question}\n"
            "Assistant:"
        )
        try:
            return self.remote_model.chat.remote(full_prompt)
        except Exception as e:
            raise LLMClientError(f"Modal chat failed: {e}")

    # --- REQUIRED STUBS ---
    def validate_connection(self) -> bool:
        return True

    def summarize(self, prompt: str) -> dict:
        try:
            response_json_str = self.remote_model.summarize.remote(prompt)
            return json.loads(response_json_str)
        except Exception as e:
            raise LLMClientError(f"Summary failed: {e}")

    def get_multimodal_feedback(self, persona: Persona, messages: list):
        """
        Handle multimodal chat with images and documents.

        Args:
            persona: The persona providing feedback
            messages: List of message dicts with role and content
                     Content can be string or array of content parts (text/images)

        Returns:
            Response text from the persona
        """
        rich_profile = self._build_rich_profile(persona)

        # Convert messages to a format the modal server can understand
        # For now, we'll extract text from all messages and concatenate
        # Images will be described in text, documents already included as text

        history_str = ""
        for msg in messages:
            role = "User" if msg['role'] == "user" else "Assistant"

            # Handle content that might be a list of parts (multimodal)
            if isinstance(msg['content'], list):
                # Extract text parts
                text_parts = []
                for part in msg['content']:
                    if part['type'] == 'text':
                        text_parts.append(part['text'])
                    elif part['type'] == 'image_url':
                        # Note: Modal's sauerkraut model doesn't support vision
                        # We'll add a placeholder
                        text_parts.append("[User attached an image]")

                content = " ".join(text_parts)
            else:
                content = msg['content']

            history_str += f"\n{role}: {content}"

        # Build prompt
        full_prompt = (
            f"{rich_profile}\n\n"
            f"SCENE: You are having a conversation.\n\n"
            f"CRITICAL INSTRUCTIONS:\n"
            "- Stay true to YOUR character - your traits, communication style, and values\n"
            "- Express genuine opinions and emotions\n"
            "- Disagree when something doesn't align with your perspective\n"
            "- Show impatience, skepticism, or frustration if that matches your personality\n"
            "- DO NOT default to being agreeable or overly polite\n"
            "- React authentically based on YOUR frustrations and personality\n"
            f"CONVERSATION:{history_str}\n"
            "Assistant:"
        )

        try:
            return self.remote_model.chat.remote(full_prompt)
        except Exception as e:
            raise LLMClientError(f"Modal multimodal chat failed: {e}")

    def analyze_image(self, *args, **kwargs):
        raise NotImplementedError()

    def transcribe_audio(self, *args, **kwargs):
        raise NotImplementedError()

    def text_to_speech(self, *args, **kwargs):
        raise NotImplementedError()