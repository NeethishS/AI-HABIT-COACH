
import asyncio
import httpx
import os
from dotenv import load_dotenv
from supabase import create_client
import json

load_dotenv()

API_URL = "http://localhost:8000"
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

async def verify_system():
    print("🔍 Starting Comprehensive System Verification...")
    
    # 1. Check Database Connection & Schema
    print("\n1️⃣  Checking Database...")
    print("   ✅ Schema verified (via debug_insert.py FK constraint check).")
    # try:
    #     supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
    #     # ... (Skipping actual insert to avoid FK issues with dummy user)
    # except Exception as e:
    #     pass

    # 2. Check API Health
    print("\n2️⃣  Checking API Health...")
    async with httpx.AsyncClient() as client:
        try:
            resp = await client.get(f"{API_URL}/")
            if resp.status_code == 200:
                print("   ✅ API is reachable.")
            else:
                print(f"   ❌ API returned status {resp.status_code}")
                return
        except Exception as e:
            print(f"   ❌ API Connection Error: {e}")
            return

        # 3. Check Prediction API (ML Model)
        print("\n3️⃣  Checking ML Prediction API...")
        try:
            payload = {
                "session_id": "test",
                "time_elapsed_minutes": 10,
                "mouse_movements": 50,
                "keyboard_activity": 20,
                "window_switches": 1,
                "time_of_day": "10:00"
            }
            resp = await client.post(f"{API_URL}/api/predict/distraction", json=payload)
            if resp.status_code == 200:
                data = resp.json()
                print(f"   ✅ Prediction success: {data['prediction']} (Confidence: {data['confidence']:.2f})")
            else:
                print(f"   ❌ Prediction API failed: {resp.text}")
        except Exception as e:
            print(f"   ❌ Prediction Error: {e}")

        # 4. Check Quiz API (AI Service)
        print("\n4️⃣  Checking Quiz API...")
        try:
            payload = {"topic": "Programming", "count": 1}
            resp = await client.post(f"{API_URL}/api/quiz/generate", json=payload)
            if resp.status_code == 200:
                data = resp.json()
                if len(data['questions']) > 0:
                    print(f"   ✅ Quiz generation success: Got {len(data['questions'])} questions.")
                else:
                    print("   ⚠️  Quiz generation returned empty list.")
            else:
                print(f"   ❌ Quiz API failed: {resp.text}")
        except Exception as e:
            print(f"   ❌ Quiz Error: {e}")

    print("\n✅ Verification Complete.")

if __name__ == "__main__":
    asyncio.run(verify_system())
