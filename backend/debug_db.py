import asyncio
import os
import uuid
from datetime import datetime
from dotenv import load_dotenv
from services.db_service import DatabaseService

# Load env vars
load_dotenv()

async def main():
    print("--- Debugging Schema Discovery (Minimal User) ---")
    
    db = DatabaseService()
    if not db.client:
        print("❌ Database client not initialized")
        return

    # 1. Get a valid user from Auth
    print("\n1. Fetching a user from Auth Admin API...")
    try:
        users_response = db.client.auth.admin.list_users()
        user_id = None
        user_email = "test@example.com"
        
        if isinstance(users_response, list) and users_response:
            user_id = users_response[0].id
            user_email = users_response[0].email
        elif hasattr(users_response, 'users') and users_response.users:
            user_id = users_response.users[0].id
            user_email = users_response.users[0].email
            
        if not user_id:
            print("❌ No users found in Auth.")
            return
            
        print(f"✅ Found valid user_id: {user_id}")
        
    except Exception as e:
        print(f"❌ Error fetching auth users: {e}")
        return

    # 2. Ensure user exists in public.users (Minimal)
    print(f"\n2. Ensuring user {user_id} exists in public.users...")
    try:
        # Check if exists
        res = db.client.table("users").select("id").eq("id", user_id).execute()
        if not res.data:
            print("User not in public.users. Inserting minimal data...")
            user_data = {
                "id": user_id,
                "email": user_email
                # No name, no created_at
            }
            
            db.client.table("users").insert(user_data).execute()
            print("✅ User inserted into public.users")
        else:
            print("✅ User already exists in public.users")
            
    except Exception as e:
        print(f"❌ Error syncing user: {e}")
        # If this fails, we can't proceed with session insert
        return

    # 3. Test: Ultra Minimal Insert into sessions
    print(f"\n3. Attempting insert into sessions with user_id: {user_id}...")
    data = {
        "user_id": user_id
    }
    
    try:
        result = db.client.table("sessions").insert(data).execute()
        print("✅ Insert SUCCESS!")
        print("Returned Data (Schema):")
        if result.data:
            print(result.data[0])
            print("\nColumns found:", list(result.data[0].keys()))
            
            # Cleanup session
            db.client.table("sessions").delete().eq("id", result.data[0]['id']).execute()
        else:
            print("⚠️ Insert succeeded but returned no data.")
            
    except Exception as e:
        print(f"❌ Insert FAILED: {e}")
        
        # Retry with ID
        print("\nRetrying with ID included...")
        session_id = str(uuid.uuid4())
        data["id"] = session_id
        try:
            result = db.client.table("sessions").insert(data).execute()
            print("✅ Insert with ID SUCCESS!")
            if result.data:
                print("Columns found:", list(result.data[0].keys()))
                db.client.table("sessions").delete().eq("id", session_id).execute()
        except Exception as ex:
            print(f"❌ Insert with ID FAILED: {ex}")

if __name__ == "__main__":
    asyncio.run(main())
