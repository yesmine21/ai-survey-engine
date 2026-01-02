"""LLM client and orchestration module."""
import json
import os
import time
from typing import List
from dotenv import load_dotenv
from openai import OpenAI
from .models import Persona, Question, LLMResponse
from .exceptions import LLMClientError
from datetime import datetime
from tqdm import tqdm  # type: ignore  # Progress bar
from .models import SurveyResponse, PersonaList, QuestionList, SurveyResponseList
from concurrent.futures import ThreadPoolExecutor
from threading import Lock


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
                    print(f"Invalid choice_id '{choice_id}', retrying...")
                    time.sleep(1)
                    continue

                reasoning = data.get("reasoning", "")
                return LLMResponse(choice_id=choice_id, reasoning=reasoning)

            except LLMClientError:
                raise
            except Exception as e:
                if attempt == 2:
                    raise LLMClientError(f"API call failed: {e}") from e
                print(f"Error: {e}, retrying...")
                time.sleep(1)

        raise LLMClientError("Exhausted retries without returning")
    
class Orchestrator :
    """Orchestrates the survey execution."""
    def __init__(self, llm_client: LLMClient,personas: PersonaList, questions: QuestionList, iterations: int = 1,):
        """Initialize the orchestrator.

        Args:

            llm_client: LLMClient instance

            personas: List of personas

            questions: List of questions

            iterations: Number of times to run each persona

        """
        self.llm_client = llm_client
        self.personas = personas
        self.questions = questions
        self.iterations = iterations
        self.results : SurveyResponseList = []
        self.failures : list[dict] = []  # track failed tasks
        self._lock = Lock()
    def run (self) -> SurveyResponseList:
        """Run the survey using a simple thread pool (parallel calls)."""
        tasks = [
            (persona, question, iteration)
            for persona in self.personas
            for iteration in range(1, self.iterations + 1)
            for question in self.questions
        ]

        with ThreadPoolExecutor(max_workers=4) as pool:
            list(tqdm(pool.map(self._process_task, tasks), total=len(tasks), desc="Survey Progress"))

        # Summary
        success_count = len(self.results)
        failure_count = len(self.failures)
        total_count = success_count + failure_count
        print(f"Survey finished: {success_count} succeeded, {failure_count} failed, total {total_count}")
        if failure_count:
            print("Failed tasks:")
            for f in self.failures:
                print(f"  persona={f['persona_id']} question={f['question_id']} iteration={f['iteration']} error={f['error']}")
        return self.results

    def _process_task(self, task):
        """Process a single (persona, question, iteration) task (thread-safe appends)."""
        persona, question, iteration = task
        try:
            response = self.llm_client.ask_question(persona, question)
            survey_response = SurveyResponse(
                timestamp=datetime.now(),
                persona_id=persona.id,
                iteration=iteration,
                question_id=question.id,
                chosen_option=response.choice_id,
                reasoning=response.reasoning,
                model_used=self.llm_client.model,
            )
            with self._lock:
                self.results.append(survey_response)
        except Exception as e:
            with self._lock:
                self.failures.append({
                    "persona_id": persona.id,
                    "question_id": question.id,
                    "iteration": iteration,
                    "error": str(e),
                })





        

