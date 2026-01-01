"""Test OpenAI API connection."""
import os 
from dotenv import load_dotenv
from openai import OpenAI

# Load API key froml .env
load_dotenv()
# Create client 
client = OpenAI()
# Make a simple response 
response = client.chat.completions.create(
    model="gpt-3.5-turbo",
    messages=[
        {"role":"system","content":"You are a helpful assistant."},
        {"role":"user","content":"""Answer this question:
        What is your favorite color?
        Options:
        A: Red
        B: Blue
        Respond in JSON format:
        {"choice_id": "A or B", "reasoning": "why you chose this"}
        """}

    ],
    temperature=0.7,
    response_format={"type": "json_object"},  # Force JSON output
)
# Print the response
print(response.choices[0].message.content)
