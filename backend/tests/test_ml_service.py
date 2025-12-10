"""
Tests for ML Prediction Service
"""

import pytest
from fastapi.testclient import TestClient


class TestDistractionPrediction:
    """Test cases for distraction prediction"""

    def test_predict_distraction(self, client: TestClient, sample_prediction_data):
        """Test distraction prediction with valid data"""
        response = client.post("/api/predict/distraction", json=sample_prediction_data)
        
        assert response.status_code == 200
        data = response.json()
        
        # Should have prediction result
        assert "prediction" in data or "distraction_risk" in data
        assert "probability" in data or "confidence" in data

    def test_predict_high_activity(self, client: TestClient):
        """Test prediction with high activity levels"""
        high_activity_data = {
            "session_id": "test_123",
            "time_elapsed_minutes": 20,
            "mouse_movements": 200,  # High activity
            "keyboard_activity": 300,
            "window_switches": 10,
            "time_of_day": "14:00"
        }
        
        response = client.post("/api/predict/distraction", json=high_activity_data)
        
        assert response.status_code == 200

    def test_predict_low_activity(self, client: TestClient):
        """Test prediction with low activity levels"""
        low_activity_data = {
            "session_id": "test_456",
            "time_elapsed_minutes": 25,
            "mouse_movements": 10,  # Low activity
            "keyboard_activity": 5,
            "window_switches": 0,
            "time_of_day": "09:00"
        }
        
        response = client.post("/api/predict/distraction", json=low_activity_data)
        
        assert response.status_code == 200


class TestFocusScoreCalculation:
    """Test cases for focus score calculation"""

    def test_calculate_focus_score(self, client: TestClient, sample_focus_score_data):
        """Test focus score calculation with valid data"""
        response = client.post("/api/predict/focus-score", json=sample_focus_score_data)
        
        assert response.status_code == 200
        data = response.json()
        
        # Should have focus score
        assert "focus_score" in data or "score" in data

    def test_focus_score_completed_session(self, client: TestClient):
        """Test focus score for completed session"""
        completed_data = {
            "session_duration": 25,
            "distractions": 1,
            "completed": True,
            "time_of_day": "10:00"
        }
        
        response = client.post("/api/predict/focus-score", json=completed_data)
        
        assert response.status_code == 200
        data = response.json()
        
        # Completed session should have decent score
        if "focus_score" in data:
            assert data["focus_score"] > 0

    def test_focus_score_incomplete_session(self, client: TestClient):
        """Test focus score for incomplete session"""
        incomplete_data = {
            "session_duration": 15,
            "distractions": 5,
            "completed": False,
            "time_of_day": "15:00"
        }
        
        response = client.post("/api/predict/focus-score", json=incomplete_data)
        
        assert response.status_code == 200


class TestOptimalTimes:
    """Test cases for optimal study time prediction"""

    def test_get_optimal_times(self, client: TestClient, mock_user_id):
        """Test retrieving optimal study times"""
        response = client.get(f"/api/predict/optimal-time/{mock_user_id}")
        
        assert response.status_code == 200
        data = response.json()
        
        # Should have time recommendations
        assert "optimal_times" in data or "recommendations" in data

    def test_optimal_times_structure(self, client: TestClient, mock_user_id):
        """Test optimal times data structure"""
        response = client.get(f"/api/predict/optimal-time/{mock_user_id}")
        
        assert response.status_code == 200
        data = response.json()
        
        # Should be a dict or list
        assert isinstance(data, (dict, list))


class TestPredictionValidation:
    """Test cases for prediction data validation"""

    def test_missing_required_fields(self, client: TestClient):
        """Test prediction with missing required fields"""
        incomplete_data = {
            "session_id": "test_123",
            # Missing other required fields
        }
        
        response = client.post("/api/predict/distraction", json=incomplete_data)
        
        # Should return validation error
        assert response.status_code == 422

    def test_invalid_time_format(self, client: TestClient):
        """Test prediction with invalid time format"""
        invalid_data = {
            "session_id": "test_123",
            "time_elapsed_minutes": 15,
            "mouse_movements": 50,
            "keyboard_activity": 100,
            "window_switches": 3,
            "time_of_day": "invalid_time"  # Invalid format
        }
        
        response = client.post("/api/predict/distraction", json=invalid_data)
        
        # May accept or validate
        assert response.status_code in [200, 422]
