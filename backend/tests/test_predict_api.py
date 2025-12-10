
import pytest
from unittest.mock import AsyncMock, patch
from httpx import ASGITransport, AsyncClient
from main import app

@pytest.fixture
async def test_client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        yield client

@pytest.fixture
def mock_db_service():
    with patch("api.predict.db_service") as mock:
        yield mock

@pytest.mark.asyncio
async def test_predict_distraction(test_client):
    response = await test_client.post("/api/predict/distraction", json={
        "session_id": "sess_123",
        "time_elapsed_minutes": 10,
        "mouse_movements": 100,
        "keyboard_activity": 50,
        "window_switches": 2,
        "time_of_day": "10:00"
    })
    
    assert response.status_code == 200
    data = response.json()
    assert "prediction" in data
    assert "confidence" in data

@pytest.mark.asyncio
async def test_calculate_focus_score(test_client):
    response = await test_client.post("/api/predict/focus-score", json={
        "session_duration": 25,
        "distractions": 1,
        "completed": True,
        "time_of_day": "10:00"
    })
    
    assert response.status_code == 200
    data = response.json()
    assert "focus_score" in data
    assert data["focus_score"] > 0

@pytest.mark.asyncio
async def test_get_optimal_time(test_client, mock_db_service):
    mock_db_service.get_user_sessions = AsyncMock(return_value=[
        {"duration_minutes": 25, "focus_score": 90, "started_at": "2023-01-01T10:00:00"}
    ])
    
    response = await test_client.get("/api/predict/optimal-time/user_123")
    
    assert response.status_code == 200
    data = response.json()
    assert "optimal_times" in data
    mock_db_service.get_user_sessions.assert_called_once()
