"""
Tests for Progress API endpoints
"""

import pytest
from fastapi.testclient import TestClient


class TestProgressOverview:
    """Test cases for progress overview endpoint"""

    def test_get_progress_overview(self, client: TestClient, mock_user_id):
        """Test retrieving progress overview"""
        response = client.get(f"/api/progress/overview?user_id={mock_user_id}")
        
        assert response.status_code == 200
        data = response.json()
        
        # Should have activity data
        assert "activity" in data or "daily_stats" in data
        
    def test_progress_overview_structure(self, client: TestClient, mock_user_id):
        """Test progress overview data structure"""
        response = client.get(f"/api/progress/overview?user_id={mock_user_id}")
        
        assert response.status_code == 200
        data = response.json()
        
        # Check for expected keys
        expected_keys = ["activity", "summary", "streaks"]
        # At least some of these should be present
        assert any(key in data for key in expected_keys)

    def test_progress_overview_missing_user(self, client: TestClient):
        """Test progress overview without user_id"""
        response = client.get("/api/progress/overview")
        
        # Should return error for missing user_id
        assert response.status_code in [400, 422]

    def test_progress_overview_invalid_user(self, client: TestClient):
        """Test progress overview with invalid user_id"""
        response = client.get("/api/progress/overview?user_id=invalid_user")
        
        # Should still return 200 with empty data or 404
        assert response.status_code in [200, 404]


class TestProgressData:
    """Test cases for progress data validation"""

    def test_progress_activity_format(self, client: TestClient, mock_user_id):
        """Test that activity data is in correct format"""
        response = client.get(f"/api/progress/overview?user_id={mock_user_id}")
        
        assert response.status_code == 200
        data = response.json()
        
        if "activity" in data:
            activity = data["activity"]
            assert isinstance(activity, list)
            
            # If there's activity data, check structure
            if len(activity) > 0:
                first_item = activity[0]
                # Should have date and metrics
                assert "date" in first_item or "day" in first_item

    def test_progress_summary_metrics(self, client: TestClient, mock_user_id):
        """Test that summary contains expected metrics"""
        response = client.get(f"/api/progress/overview?user_id={mock_user_id}")
        
        assert response.status_code == 200
        data = response.json()
        
        if "summary" in data:
            summary = data["summary"]
            # Should have numeric metrics
            assert isinstance(summary, dict)
