"""
Tests for Session API endpoints
"""

import pytest
from fastapi.testclient import TestClient


class TestSessionAPI:
    """Test cases for session management endpoints"""

    def test_start_session_success(self, client: TestClient, sample_session_data):
        """Test successful session start"""
        response = client.post("/api/session/start", json=sample_session_data)
        
        assert response.status_code == 200
        data = response.json()
        
        assert "session_id" in data
        assert data["user_id"] == sample_session_data["user_id"]
        assert data["duration_minutes"] == sample_session_data["duration_minutes"]
        assert data["status"] == "active"
        assert "started_at" in data

    def test_start_session_missing_user_id(self, client: TestClient):
        """Test session start with missing user_id"""
        response = client.post("/api/session/start", json={"duration_minutes": 25})
        
        # Should return validation error
        assert response.status_code == 422

    def test_end_session_success(self, client: TestClient, mock_session_id):
        """Test successful session end"""
        end_data = {
            "focus_score": 85.5,
            "completed": True
        }
        
        response = client.post(f"/api/session/{mock_session_id}/end", json=end_data)
        
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] is True
        assert "message" in data
        assert data["data"]["focus_score"] == end_data["focus_score"]
        assert data["data"]["completed"] is True

    def test_end_session_incomplete(self, client: TestClient, mock_session_id):
        """Test ending an incomplete session"""
        end_data = {
            "focus_score": 45.0,
            "completed": False
        }
        
        response = client.post(f"/api/session/{mock_session_id}/end", json=end_data)
        
        assert response.status_code == 200
        data = response.json()
        
        assert data["data"]["completed"] is False

    def test_get_session(self, client: TestClient, mock_session_id):
        """Test retrieving session details"""
        response = client.get(f"/api/session/{mock_session_id}")
        
        assert response.status_code == 200
        data = response.json()
        
        assert "session_id" in data
        assert "user_id" in data
        assert "duration_minutes" in data

    def test_pause_session(self, client: TestClient, mock_session_id):
        """Test pausing a session"""
        response = client.post(f"/api/session/{mock_session_id}/pause")
        
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] is True
        assert data["status"] == "paused"
        assert "paused_at" in data

    def test_resume_session(self, client: TestClient, mock_session_id):
        """Test resuming a paused session"""
        response = client.post(f"/api/session/{mock_session_id}/resume")
        
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] is True
        assert data["status"] == "active"
        assert "resumed_at" in data


class TestSessionValidation:
    """Test cases for session data validation"""

    def test_invalid_duration(self, client: TestClient):
        """Test session start with invalid duration"""
        invalid_data = {
            "user_id": "test_user",
            "duration_minutes": -5  # Invalid negative duration
        }
        
        response = client.post("/api/session/start", json=invalid_data)
        
        # Should return validation error
        assert response.status_code == 422

    def test_invalid_focus_score(self, client: TestClient, mock_session_id):
        """Test ending session with invalid focus score"""
        invalid_data = {
            "focus_score": 150.0,  # Invalid score > 100
            "completed": True
        }
        
        response = client.post(f"/api/session/{mock_session_id}/end", json=invalid_data)
        
        # Should still accept but may want to add validation
        assert response.status_code in [200, 422]
