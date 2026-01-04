"""LLM client and orchestration module."""
from typing import List
from dotenv import load_dotenv
from .models import Persona, Question, LLMResponse
from .exceptions import LLMClientError
from .llm_providers.base import LLMProvider
from datetime import datetime
from tqdm import tqdm  # type: ignore  # Progress bar
from .models import SurveyResponse, PersonaList, QuestionList, SurveyResponseList
from concurrent.futures import ThreadPoolExecutor
from threading import Lock


load_dotenv()
    
class Orchestrator :
    """Orchestrates the survey execution."""
    def __init__(self, provider: LLMProvider, personas: PersonaList, questions: QuestionList, iterations: int = 1):
        """Initialize the orchestrator.
        Args:
            provider: LLMProvider instance (OpenAI, Ollama, etc.)
            personas: List of personas
            questions: List of questions
            iterations: Number of times to run each persona
        """
        self.provider = provider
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
            response = self.provider.ask_question(persona, question)
            survey_response = SurveyResponse(
                timestamp=datetime.now(),
                persona_id=persona.id,
                iteration=iteration,
                question_id=question.id,
                chosen_option=response.choice_id,
                reasoning=response.reasoning,
                model_used=self.provider.model,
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





        

