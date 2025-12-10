import asyncio
import os
from dotenv import load_dotenv
from services.ai_service import AIService

load_dotenv()

async def test_feedback():
    ai = AIService()
    print(f"OpenRouter Key present: {bool(ai.openrouter_api_key)}")
    
    session_data = {
        "duration_minutes": 45,
        "focus_score": 88,
        "completed": True
    }
    
    print("Generating feedback...")
    feedback = await ai.generate_session_feedback(session_data)
    print("\n--- FEEDBACK ---")
    print(feedback)
    print("----------------")

if __name__ == "__main__":
    asyncio.run(test_feedback())
