"""
Pytest configuration and fixtures for backend tests
"""

import pytest
from fastapi.testclient import TestClient
from main import app


@pytest.fixture
def client():
    """
    Create a test client for the FastAPI app
    """
    return TestClient(app)


@pytest.fixture
def mock_user_id():
    """
    Mock user ID for testing
    """
    return "test_user_123"


@pytest.fixture
def mock_session_id():
    """
    Mock session ID for testing
    """
    return "test_session_456"


@pytest.fixture
def sample_session_data():
    """
    Sample session data for testing
    """
    return {
        "user_id": "test_user_123",
        "duration_minutes": 25
    }


@pytest.fixture
def sample_quiz_data():
    """
    Sample quiz data for testing
    """
    return {
        "difficulty": "medium",
        "topic": "Python Programming",
        "count": 5
    }


@pytest.fixture
def sample_prediction_data():
    """
    Sample prediction data for testing
    """
    return {
        "session_id": "test_session_123",
        "time_elapsed_minutes": 15,
        "mouse_movements": 50,
        "keyboard_activity": 100,
        "window_switches": 3,
        "time_of_day": "14:30"
    }


@pytest.fixture
def sample_focus_score_data():
    """
    Sample focus score calculation data
    """
    return {
        "session_duration": 25,
        "distractions": 2,
        "completed": True,
        "time_of_day": "09:00"
    }
