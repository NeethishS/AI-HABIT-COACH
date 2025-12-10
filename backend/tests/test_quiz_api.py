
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
    with patch("api.quiz.db_service") as mock:
        yield mock

@pytest.mark.asyncio
async def test_generate_quiz(test_client):
    response = await test_client.post("/api/quiz/generate", json={
        "topic": "Programming",
        "count": 3
    })
    
    assert response.status_code == 200
    data = response.json()
    assert data["topic"] == "Programming"
    assert len(data["questions"]) == 3
    assert "question" in data["questions"][0]

@pytest.mark.asyncio
async def test_submit_quiz(test_client, mock_db_service):
    mock_db_service.save_quiz_result = AsyncMock(return_value={"id": "result_123"})
    
    response = await test_client.post("/api/quiz/submit", json={
        "user_id": "user_123",
        "topic": "Programming",
        "score": 80,
        "correct": 4,
        "total_questions": 5,
        "accuracy": 0.8,
        "answers": {"q1": 1},
        "time_taken": 120
    })
    
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    mock_db_service.save_quiz_result.assert_called_once()

@pytest.mark.asyncio
async def test_get_quiz_stats(test_client, mock_db_service):
    mock_db_service.get_quiz_history = AsyncMock(return_value=[
        {"topic": "Programming", "score": 80},
        {"topic": "DSA", "score": 60}
    ])
    
    response = await test_client.get("/api/quiz/stats?user_id=user_123")
    
    assert response.status_code == 200
    data = response.json()
    assert len(data["by_topic"]) > 0
    mock_db_service.get_quiz_history.assert_called_once()
