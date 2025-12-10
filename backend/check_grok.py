import os
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

api_key = os.getenv("OPENROUTER_API_KEY")
print(f"API Key found: {bool(api_key)}")
if api_key:
    print(f"Key starts with: {api_key[:5]}...")

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=api_key,
)

try:
    models = client.models.list()
    for model in models.data:
        if "grok" in model.id.lower():
            print(model.id)
except Exception as e:
    print(f"Error: {e}")
