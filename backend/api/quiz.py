"""
Quiz API Routes
Handles quiz generation, submission, and statistics
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any
from collections import defaultdict
from services.ai_service import AIService
from services.db_service import DatabaseService

router = APIRouter(prefix="/api/quiz", tags=["quiz"])
db_service = DatabaseService()
ai_service = AIService()

# --- Models ---

class QuizGenerateRequest(BaseModel):
    difficulty: str = "medium"
    topic: str
    count: int = 5

class QuizSubmitRequest(BaseModel):
    user_id: str
    topic: str
    score: int
    correct: int
    total_questions: int
    accuracy: float
    answers: Dict[str, int] # questionId: selectedOptionIndex
    time_taken: int

class QuizResultResponse(BaseModel):
    success: bool
    message: str
    data: Optional[Dict[str, Any]] = None

# --- Routes ---

@router.post("/generate")
async def generate_quiz(request: QuizGenerateRequest):
    """
    Generate quiz questions for a specific topic
    """
    try:
        questions = await ai_service.generate_quiz_questions(
            difficulty=request.difficulty,
            topic=request.topic,
            count=request.count
        )
        
        return {
            "topic": request.topic,
            "questions": questions
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/submit", response_model=QuizResultResponse)
async def submit_quiz(request: QuizSubmitRequest):
    """
    Submit quiz results and save to database
    """
    try:
        # Prepare data for DB
        result_data = {
            "user_id": request.user_id,
            "topic": request.topic,
            "score": request.score,
            "correct": request.correct,
            "total_questions": request.total_questions,
            "accuracy": request.accuracy,
            "answers": request.answers, # JSON
            "time_taken": request.time_taken
        }
        
        # Save to DB
        saved_result = await db_service.save_quiz_result(result_data)
        
        return QuizResultResponse(
            success=True,
            message="Quiz result saved successfully",
            data=saved_result
        )
    except Exception as e:
        print(f"Error submitting quiz: {e}")
        # Return success=False but don't crash client if DB fails? 
        # Or raise HTTP exception. Let's raise for now so client knows.
        raise HTTPException(status_code=500, detail=f"Failed to save result: {str(e)}")


@router.get("/topics")
async def get_quiz_topics():
    """
    Get available quiz topics
    """
    return {
        "topics": [
            {"id": "Programming", "name": "Programming"},
            {"id": "DSA", "name": "DSA"},
            {"id": "DBMS", "name": "DBMS"},
            {"id": "OS", "name": "Operating Systems"},
            {"id": "Aptitude", "name": "Aptitude"}
        ]
    }


@router.get("/stats")
async def get_quiz_stats(user_id: str):
    """
    Get quiz statistics for a user
    
    Args:
        user_id: User ID
        
    Returns:
        Quiz statistics by topic and weak topics
    """
    try:
        # Fetch quiz results from database
        quiz_results = await db_service.get_quiz_history(user_id, limit=100)
        
        # Initialize topic stats
        topic_stats = defaultdict(lambda: {"total_score": 0, "attempts": 0})
        
        # Process results
        for result in quiz_results:
            topic = result.get('topic', 'Unknown')
            score = result.get('score', 0)
            topic_stats[topic]["total_score"] += score
            topic_stats[topic]["attempts"] += 1
        
        # Format by_topic
        by_topic = []
        weak_topics = []
        
        for topic, stats in topic_stats.items():
            avg_score = stats["total_score"] / stats["attempts"] if stats["attempts"] > 0 else 0
            by_topic.append({
                "topic": topic,
                "avg_score": round(avg_score, 2),
                "attempts": stats["attempts"]
            })
            
            # Identify weak topics (< 70%)
            if avg_score < 70 and stats["attempts"] > 0:
                weak_topics.append(topic)
        
        return {
            "by_topic": by_topic,
            "recent_weak_topics": weak_topics
        }
    except Exception as e:
        print(f"Quiz stats error: {e}")
        return {
            "by_topic": [],
            "recent_weak_topics": []
        }
