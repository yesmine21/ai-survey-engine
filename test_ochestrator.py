from src.loader import load_survey_data
from src.engine import LLMClient, Orchestrator

# Load data

questions, personas = load_survey_data(
    "data/input/survey.json",
    "data/input/personas.json"
)
# Create client and orchestrator
client = LLMClient()

orchestrator = Orchestrator(
    llm_client=client,
    personas=personas,
    questions=questions,
    iterations=1,
)

# Run the survey
results = orchestrator.run()

# Print results
for r in results:
    print(f"\nPersona: {r.persona_id}")
    print(f"Question: {r.question_id}")
    print(f"Answer: {r.chosen_option}")
    print(f"Reasoning: {r.reasoning}")
    print("-" * 50)
