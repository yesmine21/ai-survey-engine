from src.loader import load_survey_data
from src.engine import LLMClient

# Load data 
questions, personas = load_survey_data( 
    "data/input/survey.json",
    "data/input/personas.json"
)
# Create client 
client = LLMClient()

# Test with first persona and first question 
# persona[0] : Introvert 
# persona[1] : Extrovert 
# question[0] : favourite colour
# qestion[1] : Do you prefer working alone or in a team?

persona = personas[0]
question = questions[0]
print(f"Persona: {persona.name}")
print(f"Question: {question.text}")
print()

response = client.ask_question(persona, question)
print(f"Answer: {response.choice_id}")
print(f"Reasoning: {response.reasoning}")
