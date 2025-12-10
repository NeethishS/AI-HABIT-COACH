
import asyncio
import os
from dotenv import load_dotenv
from supabase import create_client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

async def debug_insert():
    print("Debugging Insert...")
    try:
        supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
        dummy_session = {
            "user_id": "00000000-0000-0000-0000-000000000000",
            "duration_minutes": 1,
            "session_type": "test",
            "status": "active",
            "completed": False
        }
        print(f"Attempting to insert: {dummy_session}")
        data = supabase.table("sessions").insert(dummy_session).execute()
        print("✅ Insert successful!")
        print(data)
    except Exception as e:
        print("❌ Insert Failed!")
        print(f"Error Type: {type(e)}")
        print(f"Error Details: {e}")
        if hasattr(e, 'code'):
            print(f"Code: {e.code}")
        if hasattr(e, 'details'):
            print(f"Details: {e.details}")
        if hasattr(e, 'message'):
            print(f"Message: {e.message}")

if __name__ == "__main__":
    asyncio.run(debug_insert())
