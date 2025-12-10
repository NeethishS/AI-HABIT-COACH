import asyncio
import os
import requests
from dotenv import load_dotenv
from services.db_service import DatabaseService

# Load env vars
load_dotenv()

async def main():
    print("--- Checking System State ---")
    
    db = DatabaseService()
    if not db.client:
        print("❌ Database client not initialized")
        return

    # 1. Check Session Count
    try:
        # We need to use count='exact', head=True to just get count
        # But supabase-py might not support it easily.
        # We'll just select id
        res = db.client.table("sessions").select("id", count="exact").execute()
        count = len(res.data)
        print(f"Total Sessions in DB: {count}")
        
        if count > 0:
            print("Sample Session:", res.data[0])
    except Exception as e:
        print(f"❌ Error counting sessions: {e}")

    # 2. Check API
    print("\n--- Checking API ---")
    # We need a user_id. We'll try to find one from DB or Auth
    user_id = None
    try:
        users = db.client.table("users").select("id").limit(1).execute()
        if users.data:
            user_id = users.data[0]['id']
            print(f"Testing with user_id: {user_id}")
            
            try:
                response = requests.get(f"http://localhost:8000/api/user/{user_id}/dashboard")
                print(f"API Status: {response.status_code}")
                print("API Response:", response.json())
            except Exception as ex:
                print(f"❌ API Request failed: {ex}")
        else:
            print("⚠️ No users in public.users to test API with.")
            
    except Exception as e:
        print(f"❌ Error finding user: {e}")

if __name__ == "__main__":
    asyncio.run(main())
