"""OpenAI LLM Provider implementation."""

import json
import os
import time
import base64
from typing import Dict, List
from openai import OpenAI
from src.llm_providers.base import LLMProvider
from src.models import Persona, Question, LLMResponse
from src.exceptions import LLMClientError
from src.utils import PromptBuilder


class OpenAIProvider(LLMProvider):
    """OpenAI API provider for GPT models."""
    
    def __init__(self, model: str = "gpt-3.5-turbo", temperature: float = 0.7, **kwargs):
        """Initialize OpenAI provider.
        
        Args:
            model: OpenAI model name (gpt-3.5-turbo, gpt-4, etc.)
            temperature: Response randomness (0.0 to 2.0)
            **kwargs: Additional configuration
        """
        super().__init__(model, temperature, **kwargs)
        
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise LLMClientError("OPENAI_API_KEY not found in environment")
        
        self.client = OpenAI(api_key=api_key)
    
    def ask_question(self, persona: Persona, question: Question) -> LLMResponse:
        """Ask a persona a survey question using OpenAI API.
        
        Args:
            persona: The persona answering
            question: The question to ask
        
        Returns:
            LLMResponse with choice_id and reasoning
        
        Raises:
            LLMClientError: If the API call fails
        """
        # Build the messages
        system_message = f"""{persona.system_prompt} You are participating in a survey. Answer authentically according to your persona."""
        
        # Format options
        options_text = "\n".join(f"{key}: {value}" for key, value in question.options.items())
        user_message = f"""Question: {question.text}

Options:
{options_text}

Respond in JSON format:
{{"choice_id": "A", "reasoning": "Your explanation"}}"""
        
        # Check if model supports json_object response format
        supports_json_mode = any(
            model_name in self.model 
            for model_name in ["gpt-3.5-turbo", "gpt-4-turbo", "gpt-4o"]
        )
        
        # Call the API with retry logic
        for attempt in range(3):
            try:
                # Build request kwargs
                api_kwargs = {
                    "model": self.model,
                    "messages": [
                        {"role": "system", "content": system_message},
                        {"role": "user", "content": user_message},
                    ],
                    "temperature": self.temperature + persona.temperature_offset + (0.1 * attempt),
                }
                
                # Only add json_object for models that support it
                if supports_json_mode:
                    api_kwargs["response_format"] = {"type": "json_object"}
                
                response = self.client.chat.completions.create(**api_kwargs)
                
                # Parse the response
                if not response.choices:
                    raise LLMClientError("Empty response from API")
                
                content = response.choices[0].message.content
                if content is None:
                    raise LLMClientError("Null content in response")
                
                try:
                    data = json.loads(content)
                except json.JSONDecodeError as e:
                    raise LLMClientError(f"Invalid JSON response: {e}") from e
                
                # Validate required fields
                choice_id = data.get("choice_id")
                if choice_id is None:
                    raise LLMClientError("Missing choice_id in response")
                
                if choice_id not in question.options:
                    if attempt == 2:
                        raise LLMClientError(f"Invalid choice_id '{choice_id}'")
                    time.sleep(0.5)
                    continue
                
                reasoning = data.get("reasoning", "")
                return LLMResponse(choice_id=choice_id, reasoning=reasoning)
            
            except LLMClientError:
                raise
            except Exception as e:
                if attempt == 2:
                    raise LLMClientError(f"API call failed: {e}") from e
                time.sleep(0.5)
        
        raise LLMClientError("Exhausted retries without returning")
    
    def get_service_feedback(
        self,
        persona: Persona,
        question: str,
        service_context: str,
        response_length: str = "auto",
        conversation_history: list = None
    ) -> str:
        """Get natural language feedback from persona about a question.

        Args:
            persona: The persona providing feedback
            question: The question to ask (freeform text)
            service_context: Description/context about the service being evaluated
            response_length: Desired response length ("auto", "short", "medium", "long")
            conversation_history: List of previous messages [{"role": "user"|"assistant", "content": "..."}]

        Returns:
            Natural language response as string

        Raises:
            LLMClientError: If the API call fails
        """
        # Determine response length guidance
        length_guide = ""

        if response_length == "auto":
            # Use persona's attention span to guide response style (not strict length)
            if hasattr(persona, 'behavior') and persona.behavior.attention_span:
                if persona.behavior.attention_span == "Short":
                    length_guide = "You prefer getting to the point quickly, but still share your genuine thoughts and specific examples when relevant."
                elif persona.behavior.attention_span == "Long":
                    length_guide = "You like to think things through carefully and provide detailed, thoughtful responses."
                else:
                    length_guide = "Respond naturally with as much detail as feels right for the question."
            else:
                length_guide = "Respond naturally with as much detail as feels right for the question."
        elif response_length == "short":
            length_guide = "Keep your response concise but still genuine and specific."
        elif response_length == "medium":
            length_guide = "IMPORTANT: Keep your response to EXACTLY 2-3 sentences maximum. Be extremely brief and direct. One key point only."
        elif response_length == "long":
            length_guide = "Provide a thorough, detailed response with examples and reasoning."
        else:
            length_guide = "Respond naturally with as much detail as feels right for the question."

        # Build rich persona prompt using PromptBuilder (uses all persona attributes)
        persona_prompt = PromptBuilder.build_system_prompt(persona)

        # Add conversation context
        context_section = ""
        if service_context and service_context.strip():
            context_section = f"""

CURRENT CONVERSATION CONTEXT:
{service_context}
"""

        # Build system message
        system_message = f"""{persona_prompt}
{context_section}
CONVERSATION GUIDELINES:
- Remember and refer back to what was discussed earlier
- Be consistent with your previous statements and opinions
- React naturally to new information or clarifications
{length_guide}"""

        # Build messages array
        messages = [{"role": "system", "content": system_message}]

        # Add conversation history if provided
        if conversation_history:
            for msg in conversation_history:
                messages.append({
                    "role": msg["role"],
                    "content": msg["content"]
                })

        # Add the current question
        messages.append({"role": "user", "content": question})

        # Determine max_tokens based on response_length
        max_tokens_map = {
            "short": 100,
            "medium": 150,
            "long": 500,
            "auto": 200
        }
        max_tokens = max_tokens_map.get(response_length, 200)

        # Call the API
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                temperature=self.temperature + persona.temperature_offset,
                max_tokens=max_tokens
            )

            # Extract text response
            return response.choices[0].message.content.strip()

        except Exception as e:
            raise LLMClientError(f"OpenAI API call failed: {str(e)}")
    
    def chat(self, messages: List[Dict[str, str]]) -> str:
        """Simple chat completion method.

        Args:
            messages: List of message dicts with 'role' and 'content'

        Returns:
            Response text from the model

        Raises:
            LLMClientError: If API call fails
        """
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                temperature=self.temperature,
            )

            if not response.choices:
                raise LLMClientError("Empty response from API")

            content = response.choices[0].message.content
            if content is None:
                raise LLMClientError("Null content in response")

            return content

        except Exception as e:
            raise LLMClientError(f"Chat API call failed: {str(e)}")

    def validate_connection(self) -> bool:
        """Verify OpenAI API connection.

        Returns:
            True if API key is valid and connection works
        """
        try:
            # Try a simple API call to verify connection
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": "test"}],
                max_tokens=1,
            )
            return response is not None
        except Exception:
            return False

    # ========================================================================
    # MULTIMODAL METHODS (Phase 10: Voice & File Attachments)
    # ========================================================================

    def transcribe_audio(self, audio_path: str, language: str = None) -> Dict[str, any]:
        """Transcribe audio to text using OpenAI Whisper.

        Args:
            audio_path: Path to audio file (mp3, wav, m4a, webm)
            language: Optional language code for better accuracy

        Returns:
            Dictionary with text, language, and duration_seconds

        Raises:
            LLMClientError: If transcription fails
        """
        try:
            # Open the audio file
            with open(audio_path, "rb") as audio_file:
                # Get file size for duration estimation
                audio_file.seek(0, os.SEEK_END)
                file_size = audio_file.tell()
                audio_file.seek(0)

                # Call Whisper API
                transcript = self.client.audio.transcriptions.create(
                    model="whisper-1",
                    file=audio_file,
                    language=language,
                    response_format="verbose_json"
                )

                # Extract data
                text = transcript.text
                detected_language = transcript.language if hasattr(transcript, 'language') else (language or "en")
                duration = transcript.duration if hasattr(transcript, 'duration') else 0.0

                return {
                    "text": text,
                    "language": detected_language,
                    "duration_seconds": duration
                }

        except FileNotFoundError:
            raise LLMClientError(f"Audio file not found: {audio_path}")
        except Exception as e:
            raise LLMClientError(f"Whisper transcription failed: {str(e)}")

    def text_to_speech(self, text: str, voice: str = "alloy", speed: float = 1.0) -> Dict[str, any]:
        """Convert text to speech using OpenAI TTS.

        Args:
            text: Text to convert (max 4096 characters)
            voice: Voice to use (alloy, echo, fable, onyx, nova, shimmer)
            speed: Playback speed (0.25 to 4.0)

        Returns:
            Dictionary with audio_url (base64) and duration_seconds

        Raises:
            LLMClientError: If TTS generation fails
        """
        try:
            # Validate inputs
            if len(text) > 4096:
                raise LLMClientError("Text exceeds 4096 character limit for TTS")

            # Call TTS API
            response = self.client.audio.speech.create(
                model="tts-1",
                voice=voice,
                input=text,
                speed=speed
            )

            # Get audio bytes
            audio_bytes = response.content

            # Convert to base64 data URL
            audio_b64 = base64.b64encode(audio_bytes).decode('utf-8')
            audio_url = f"data:audio/mpeg;base64,{audio_b64}"

            # Estimate duration (rough: ~150 words per minute)
            word_count = len(text.split())
            duration = (word_count / 150) * 60 / speed

            return {
                "audio_url": audio_url,
                "duration_seconds": round(duration, 2)
            }

        except Exception as e:
            raise LLMClientError(f"TTS generation failed: {str(e)}")

    def analyze_image(self, image_data: str, prompt: str, persona: Persona) -> str:
        """Analyze an image using GPT-4 Vision.

        Args:
            image_data: Base64-encoded image data
            prompt: Question or instruction about the image
            persona: Persona context for the analysis

        Returns:
            Natural language analysis from persona's perspective

        Raises:
            LLMClientError: If image analysis fails
        """
        try:
            # Build persona system prompt
            system_prompt = PromptBuilder.build_system_prompt(persona)
            system_message = f"{system_prompt}\n\nYou are analyzing an image shared by a user. Respond naturally from your persona's perspective."

            # Build vision-capable message
            messages = [
                {
                    "role": "system",
                    "content": system_message
                },
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": prompt
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/jpeg;base64,{image_data}",
                                "detail": "auto"
                            }
                        }
                    ]
                }
            ]

            # Use vision-capable model (GPT-4o or GPT-4-turbo)
            vision_model = "gpt-4o" if "gpt-4o" not in self.model else self.model

            response = self.client.chat.completions.create(
                model=vision_model,
                messages=messages,
                temperature=self.temperature + persona.temperature_offset,
                max_tokens=500
            )

            return response.choices[0].message.content.strip()

        except Exception as e:
            raise LLMClientError(f"Image analysis failed: {str(e)}")

    def get_multimodal_feedback(
        self,
        persona: Persona,
        messages: List[Dict[str, any]]
    ) -> str:
        """Get feedback with support for multimodal content (text + images).

        Args:
            persona: The persona providing feedback
            messages: List of messages in OpenAI format (can include images)

        Returns:
            Natural language response from persona

        Raises:
            LLMClientError: If API call fails
        """
        try:
            # Build persona system prompt
            system_prompt = PromptBuilder.build_system_prompt(persona)

            # Prepare full message array with system prompt
            full_messages = [
                {"role": "system", "content": system_prompt}
            ] + messages

            # Use vision-capable model if messages contain images
            # Check if any message has image content
            has_images = False
            for msg in messages:
                if isinstance(msg.get("content"), list):
                    for content_item in msg["content"]:
                        if content_item.get("type") == "image_url":
                            has_images = True
                            break

            # Select appropriate model
            if has_images:
                model = "gpt-4o"  # Vision-capable model
            else:
                model = self.model  # Use configured model

            # Call API
            response = self.client.chat.completions.create(
                model=model,
                messages=full_messages,
                temperature=self.temperature + persona.temperature_offset,
                max_tokens=500
            )

            return response.choices[0].message.content.strip()

        except Exception as e:
            raise LLMClientError(f"Multimodal chat failed: {str(e)}")

    def summarize(self, prompt: str) -> dict:
        """Generate a summary of feedback data.

        Args:
            prompt: Prompt with feedback data to summarize

        Returns:
            Dictionary with pain_points, positive_feedback, improvement_suggestions, key_themes

        Raises:
            LLMClientError: If summarization fails
        """
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"},
                temperature=0.3  # Lower temperature for consistent summaries
            )

            content = response.choices[0].message.content
            if not content:
                raise LLMClientError("Empty response from OpenAI")

            return json.loads(content)

        except json.JSONDecodeError as e:
            raise LLMClientError(f"Invalid JSON from OpenAI: {e}")
        except Exception as e:
            raise LLMClientError(f"OpenAI summarization failed: {e}")

    # ========================================================================
    # PERSONA GENERATION (Phase 11)
    # ========================================================================

    def generate_persona_data(self, prompt: str) -> dict:
        """Generate persona data using GPT-4 with structured JSON output.

        Args:
            prompt: Detailed prompt with constraints and requirements

        Returns:
            Dictionary with all persona fields

        Raises:
            LLMClientError: If persona generation fails
        """
        try:
            # Use GPT-4 for best quality persona generation
            model = "gpt-4o" if "gpt-4o" not in self.model else self.model

            response = self.client.chat.completions.create(
                model=model,
                messages=[
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"},
                temperature=1.0,  # High creativity for diverse personas
                max_tokens=2048
            )

            # Parse JSON response
            content = response.choices[0].message.content
            if not content:
                raise LLMClientError("Empty response from OpenAI")

            data = json.loads(content)

            # Validate required fields
            required_fields = [
                "name", "system_prompt", "age_range", "occupation",
                "traits", "frustrations", "ethnicity", "sexual_orientation",
                "gender_identity", "household_type", "employment_status",
                "housing_situation", "income_level"
            ]

            for field in required_fields:
                if field not in data:
                    raise LLMClientError(f"Missing required field: {field}")

            return data

        except json.JSONDecodeError as e:
            raise LLMClientError(f"Invalid JSON from OpenAI: {e}")
        except Exception as e:
            raise LLMClientError(f"OpenAI persona generation failed: {e}")
