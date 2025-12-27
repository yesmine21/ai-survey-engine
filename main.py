from dotenv import load_dotenv
import os

load_dotenv()

print("API key loaded:", bool(os.getenv("OPENAI_API_KEY")))
print("Key preview:", (os.getenv("OPENAI_API_KEY") or "")[:5])
