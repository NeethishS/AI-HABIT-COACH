import requests
import json

def test_quiz_generation():
    url = "http://localhost:8000/api/quiz/generate"
    payload = {
        "topic": "Programming",
        "difficulty": "medium",
        "count": 1
    }
    
    with open("api_response.txt", "w") as f:
        try:
            response = requests.post(url, json=payload)
            response.raise_for_status()
            data = response.json()
            
            f.write(f"API Response Status: {response.status_code}\n")
            f.write("\nFull Response Data:\n")
            f.write(json.dumps(data, indent=2))
            
            questions = data.get("questions", [])
            if questions:
                q = questions[0]
                f.write("\n\nFirst Question Analysis:\n")
                f.write(f"ID: {q.get('id')}\n")
                f.write(f"Question: {q.get('question')}\n")
                f.write(f"Options: {q.get('options')}\n")
                f.write(f"correct_answer: {q.get('correct_answer')} (Type: {type(q.get('correct_answer'))})\n")
                f.write(f"correctAnswer: {q.get('correctAnswer')} (Type: {type(q.get('correctAnswer'))})\n")
            else:
                f.write("No questions found in response\n")
                
        except Exception as e:
            f.write(f"Error: {e}\n")

if __name__ == "__main__":
    test_quiz_generation()
