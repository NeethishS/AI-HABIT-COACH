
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
    with patch("api.sessions.db_service") as mock:
        yield mock

@pytest.mark.asyncio
async def test_start_session(test_client, mock_db_service):
    mock_db_service.create_session = AsyncMock(return_value={
        "id": "test_session_id",
        "user_id": "test_user",
        "duration_minutes": 25,
        "started_at": "2023-01-01T12:00:00",
        "completed": False
    })
    
    response = await test_client.post("/api/session/start", json={
        "user_id": "test_user",
        "duration_minutes": 25
    })
    
    assert response.status_code == 200
    data = response.json()
    assert data["session_id"] == "test_session_id"
    assert data["status"] == "active"
    mock_db_service.create_session.assert_called_once()

@pytest.mark.asyncio
async def test_end_session(test_client, mock_db_service):
    mock_db_service.update_session = AsyncMock(return_value={
        "id": "test_session_id",
        "completed": True,
        "focus_score": 90.0,
        "ended_at": "2023-01-01T12:25:00"
    })
    
    response = await test_client.post("/api/session/test_session_id/end", json={
        "focus_score": 90.0,
        "completed": True
    })
    
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["data"]["focus_score"] == 90.0
    mock_db_service.update_session.assert_called_once()

@pytest.mark.asyncio
async def test_get_session(test_client, mock_db_service):
    mock_db_service.get_session = AsyncMock(return_value={
        "id": "test_session_id",
        "user_id": "test_user",
        "duration_minutes": 25,
        "started_at": "2023-01-01T12:00:00",
        "completed": False
    })
    
    response = await test_client.get("/api/session/test_session_id")
    
    assert response.status_code == 200
    data = response.json()
    assert data["session_id"] == "test_session_id"
    mock_db_service.get_session.assert_called_once_with("test_session_id")

@pytest.mark.asyncio
async def test_pause_session(test_client, mock_db_service):
    mock_db_service.update_session = AsyncMock()
    
    response = await test_client.post("/api/session/test_session_id/pause")
    
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "paused"
    mock_db_service.update_session.assert_called_once()

@pytest.mark.asyncio
async def test_resume_session(test_client, mock_db_service):
    mock_db_service.update_session = AsyncMock()
    
    response = await test_client.post("/api/session/test_session_id/resume")
    
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "active"
    mock_db_service.update_session.assert_called_once()
