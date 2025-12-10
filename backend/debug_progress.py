import asyncio
import os
from dotenv import load_dotenv
from services.db_service import DatabaseService
from api.progress import get_progress_overview

# Load env vars
load_dotenv()

async def debug_progress():
    db = DatabaseService()
    
    # Get a user ID (we'll try to find one from the DB)
    print("Fetching a user...")
    try:
        users = db.client.table("users").select("id").limit(1).execute()
        if not users.data:
            print("No users found.")
            return
        
        user_id = users.data[0]['id']
        print(f"Testing with User ID: {user_id}")
        
        # Call the logic directly (simulating the API endpoint)
        # We can't call the endpoint function directly easily because of Depends/Query, 
        # but we can copy the logic or just call db_service methods.
        
        print("\n1. Fetching sessions...")
        sessions = await db.get_user_sessions(user_id, limit=200)
        print(f"Found {len(sessions)} sessions.")
        
        if sessions:
            print(f"Sample session keys: {sessions[0].keys()}")
            print(f"Sample session started_at: {sessions[0].get('started_at')}")
            print(f"Sample session created_at: {sessions[0].get('created_at')}")
            
        print("\n2. Testing date parsing logic...")
        from datetime import datetime, timedelta
        cutoff_date = datetime.now() - timedelta(days=30)
        
        print(f"\nCutoff date: {cutoff_date} (tzinfo: {cutoff_date.tzinfo})")
        
        valid_sessions = 0
        for session in sessions:
            date_str = session.get('started_at') or session.get('created_at')
            if not date_str:
                print("Skipping session with no date")
                continue
            
            print(f"Checking session date: {date_str}")
            try:
                # This is the logic from api/progress.py
                if 'T' in date_str:
                    session_date = datetime.fromisoformat(date_str.replace('Z', '+00:00'))
                else:
                    session_date = datetime.fromisoformat(date_str.replace(' ', 'T').replace('Z', '+00:00'))
                
                print(f"Parsed date: {session_date} (tzinfo: {session_date.tzinfo})")
                
                # Check for timezone mismatch
                if session_date.tzinfo is not None and cutoff_date.tzinfo is None:
                    print("⚠️ Timezone mismatch: session is aware, cutoff is naive")
                    # Fix for test
                    cutoff_date = cutoff_date.replace(tzinfo=session_date.tzinfo)
                
                if session_date >= cutoff_date:
                    valid_sessions += 1
                    print("✅ Session is within range")
                else:
                    print("❌ Session is too old")
            except Exception as e:
                print(f"Date parsing/comparison error for {date_str}: {e}")
                
        print(f"Valid sessions within 30 days: {valid_sessions}")
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(debug_progress())
