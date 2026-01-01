"""LLM client and orchestration module."""
import json
import os
import time
from typing import List
from dotenv import load_dotenv
from openai import OpenAI
from .models import Persona, Question, LLMResponse
from .exceptions import LLMClientError

load_dotenv()

class LLMClient :
    """Client for interacting with LLM APIs"""
    def __init__(self, model : str = "gpt-3.5-turbo",
                 temperature : float = 0.7):
        """Initialize the LLM client
        Args:
            model : Model name to use
            temperature : Response randomness (0.0 to 0.1)
        """
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise LLMClientError("OPENAI_API_KEY not found in environment")
        self.client = OpenAI(api_key=api_key)
        self.model = model 
        self.temperature = temperature
    
    def ask_question(self, persona : Persona, question : Question) -> LLMResponse:
        """Ask a persona a survey question
        Args :
            persona : The persona answering 
            question : the question to ask 
        Returns :
            parsed LLMResponse with choice and reasoning"""
        # Build the messages 
        system_message = f"""{persona.system_prompt} You are participating in a survey. Answer authentically according to your persona."""
        # Format options 
        options_text = "\n".join(f"{key}: {value}" for key, value in question.options.items())
        user_message = f"""Question: {question.text}
        options:
        {options_text}
        Respond in JSON format:
        {{"choice_id": "A", "reasoning": "Your explanation"}}"""
        
        # Call the API with retry logic
        for attempt in range(3):
            try:
                response = self.client.chat.completions.create(
                    model=self.model,
                    messages=[
                        {"role": "system", "content": system_message},
                        {"role": "user", "content": user_message},
                    ],
                    temperature=self.temperature + persona.temperature_offset + (0.1 * attempt),
                    response_format={"type": "json_object"},
                )
                # Parse the response
                content = response.choices[0].message.content
                data = json.loads(content)
                
                # Validate choice_id is in valid options
                if data.get("choice_id") not in question.options:
                    if attempt == 2:
                        raise LLMClientError("Invalid choice")
                    print("Invalid choice, retrying...")
                    time.sleep(1)
                    continue
                
                return LLMResponse(**data)
                
            except Exception as e:
                if attempt == 2:
                    raise LLMClientError("API call failed")
                print("Error, retrying...")
                time.sleep(1)