
import asyncio
import os
from dotenv import load_dotenv
from supabase import create_client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

async def check_schema():
    if not SUPABASE_URL or not SUPABASE_KEY:
        print("Supabase credentials not found.")
        return

    supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

    print("Attempting to fetch a session to inspect keys...")
    try:
        # Try to get one session
        response = supabase.table("sessions").select("*").limit(1).execute()
        if response.data:
            print("Session keys found:", response.data[0].keys())
            required_columns = [
                "duration_minutes", "session_type", "completed", "focus_score", 
                "ended_at", "status", "paused_at", "resumed_at"
            ]
            missing_columns = [col for col in required_columns if col not in response.data[0]]
            
            if missing_columns:
                print(f"❌ Missing columns: {missing_columns}")
            else:
                print("✅ All required columns exist.")
        else:
            print("No sessions found. Checking columns by attempting to select them...")
            required_columns = [
                "duration_minutes", "session_type", "completed", "focus_score", 
                "ended_at", "status", "paused_at", "resumed_at", "started_at"
            ]
            for col in required_columns:
                try:
                    supabase.table("sessions").select(col).limit(1).execute()
                    print(f"✅ Column '{col}' exists.")
                except Exception as e:
                    print(f"❌ Column '{col}' is MISSING or inaccessible: {e}")

    except Exception as e:
        print(f"Error fetching sessions: {e}")

if __name__ == "__main__":
    asyncio.run(check_schema())
