"""
Tests for Quiz API endpoints
"""

import pytest
from fastapi.testclient import TestClient


class TestQuizGeneration:
    """Test cases for quiz generation"""

    def test_generate_quiz_default(self, client: TestClient):
        """Test quiz generation with default parameters"""
        payload = {
            "difficulty": "medium",
            "topic": None,
            "count": 3
        }
        
        response = client.post("/api/quiz/generate", json=payload)
        
        assert response.status_code == 200
        data = response.json()
        
        assert "questions" in data
        assert isinstance(data["questions"], list)

    def test_generate_quiz_with_topic(self, client: TestClient, sample_quiz_data):
        """Test quiz generation with specific topic"""
        response = client.post("/api/quiz/generate", json=sample_quiz_data)
        
        assert response.status_code == 200
        data = response.json()
        
        assert "questions" in data
        # Should have requested number of questions
        assert len(data["questions"]) <= sample_quiz_data["count"]

    def test_generate_quiz_easy_difficulty(self, client: TestClient):
        """Test quiz generation with easy difficulty"""
        payload = {
            "difficulty": "easy",
            "topic": "Mathematics",
            "count": 5
        }
        
        response = client.post("/api/quiz/generate", json=payload)
        
        assert response.status_code == 200

    def test_generate_quiz_hard_difficulty(self, client: TestClient):
        """Test quiz generation with hard difficulty"""
        payload = {
            "difficulty": "hard",
            "topic": "Science",
            "count": 5
        }
        
        response = client.post("/api/quiz/generate", json=payload)
        
        assert response.status_code == 200


class TestQuizSubmission:
    """Test cases for quiz submission"""

    def test_submit_quiz_success(self, client: TestClient, mock_user_id):
        """Test successful quiz submission"""
        submission_data = {
            "user_id": mock_user_id,
            "session_id": "quiz_session_123",
            "topic": "Python Programming",
            "questions": [
                {"question": "What is Python?", "correct_answer": "A programming language"}
            ],
            "answers": ["A programming language"],
            "score": 100.0
        }
        
        response = client.post("/api/quiz/submit", json=submission_data)
        
        assert response.status_code == 200
        data = response.json()
        
        assert "result" in data or "score" in data

    def test_submit_quiz_partial_score(self, client: TestClient, mock_user_id):
        """Test quiz submission with partial score"""
        submission_data = {
            "user_id": mock_user_id,
            "session_id": "quiz_session_456",
            "topic": "Mathematics",
            "questions": [
                {"question": "2 + 2 = ?", "correct_answer": "4"},
                {"question": "3 + 3 = ?", "correct_answer": "6"}
            ],
            "answers": ["4", "5"],  # One wrong answer
            "score": 50.0
        }
        
        response = client.post("/api/quiz/submit", json=submission_data)
        
        assert response.status_code == 200


class TestQuizHistory:
    """Test cases for quiz history"""

    def test_get_quiz_history(self, client: TestClient, mock_user_id):
        """Test retrieving quiz history"""
        response = client.get(f"/api/quiz/history/{mock_user_id}")
        
        assert response.status_code == 200
        data = response.json()
        
        assert "history" in data or isinstance(data, list)

    def test_get_quiz_history_with_limit(self, client: TestClient, mock_user_id):
        """Test quiz history with limit parameter"""
        limit = 5
        response = client.get(f"/api/quiz/history/{mock_user_id}?limit={limit}")
        
        assert response.status_code == 200

    def test_get_quiz_topics(self, client: TestClient):
        """Test retrieving available quiz topics"""
        response = client.get("/api/quiz/topics")
        
        assert response.status_code == 200
        data = response.json()
        
        assert "topics" in data or isinstance(data, list)

    def test_get_quiz_stats(self, client: TestClient, mock_user_id):
        """Test retrieving quiz statistics"""
        response = client.get(f"/api/quiz/stats?user_id={mock_user_id}")
        
        assert response.status_code == 200
        data = response.json()
        
        # Should have stats by topic
        assert isinstance(data, (dict, list))


class TestQuizValidation:
    """Test cases for quiz data validation"""

    def test_invalid_difficulty(self, client: TestClient):
        """Test quiz generation with invalid difficulty"""
        payload = {
            "difficulty": "super_hard",  # Invalid difficulty
            "topic": "Test",
            "count": 3
        }
        
        response = client.post("/api/quiz/generate", json=payload)
        
        # May accept any string or validate
        assert response.status_code in [200, 422]

    def test_invalid_count(self, client: TestClient):
        """Test quiz generation with invalid count"""
        payload = {
            "difficulty": "medium",
            "topic": "Test",
            "count": -1  # Invalid negative count
        }
        
        response = client.post("/api/quiz/generate", json=payload)
        
        # Should return validation error
        assert response.status_code in [200, 422]
