import requests
import uuid

BASE_URL = "http://localhost:8000/api"
USER_ID = "d973b9b3-c356-414f-8b88-8c3903dc3144" # Valid user ID

# 1. Start Session
print("Starting session...")
start_resp = requests.post(f"{BASE_URL}/session/start", json={
    "user_id": USER_ID,
    "duration_minutes": 25
})

if start_resp.status_code != 200:
    print(f"Failed to start session: {start_resp.text}")
    exit(1)

session_data = start_resp.json()
session_id = session_data["session_id"]
print(f"Session started: {session_id}")

# 2. End Session with Feedback
print("Ending session...")
end_resp = requests.post(f"{BASE_URL}/session/{session_id}/end", json={
    "completed": True,
    "focus_score": 95,
    "duration_minutes": 25
})

if end_resp.status_code == 200:
    result = end_resp.json()
    print("Session ended successfully!")
    print(f"Feedback: {result.get('feedback')}")
else:
    print(f"Failed to end session: {end_resp.text}")
