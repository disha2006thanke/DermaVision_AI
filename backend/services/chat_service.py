import os
from pathlib import Path
from dotenv import load_dotenv
from google import genai

ENV_PATH = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(ENV_PATH, override=True)

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError(f"Gemini API key missing: {ENV_PATH}")

client = genai.Client(api_key=api_key)

def chat_with_gemini(message):
    response = client.models.generate_content(
        model="gemini-3.8-flash",
        contents=message
    )
    return response.text