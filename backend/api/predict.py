"""
ML Prediction API Routes
Handles distraction detection and focus prediction using ML models
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from services.ml_service import MLService
from services.db_service import DatabaseService

router = APIRouter(prefix="/api/predict", tags=["prediction"])
ml_service = MLService()
db_service = DatabaseService()


class DistractionPredictRequest(BaseModel):
    session_id: str
    time_elapsed_minutes: int
    mouse_movements: int
    keyboard_activity: int
    window_switches: int
    time_of_day: str  # e.g., "10:00"


class FocusScoreRequest(BaseModel):
    session_duration: int
    distractions: int
    completed: bool
    time_of_day: str


class PredictionResponse(BaseModel):
    prediction: str  # "focused" or "distracted"
    confidence: float
    recommendations: List[str]


@router.post("/distraction", response_model=PredictionResponse)
async def predict_distraction(request: DistractionPredictRequest):
    """
    Predict if user is getting distracted during a session
    
    Args:
        request: Session activity data
        
    Returns:
        Distraction prediction with confidence and recommendations
    """
    try:
        # Use ML service for prediction
        prediction, confidence = ml_service.predict_distraction(request.dict())
        
        is_distracted = prediction == "distracted"
        
        recommendations = []
        if is_distracted:
            recommendations = [
                "Take a short break",
                "Close unnecessary tabs",
                "Enable focus mode on your device",
                "Try the Pomodoro technique"
            ]
        else:
            recommendations = [
                "Great focus! Keep it up",
                "Stay hydrated",
                "Remember to blink regularly"
            ]
        
        return PredictionResponse(
            prediction=prediction,
            confidence=confidence,
            recommendations=recommendations
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/focus-score")
async def calculate_focus_score(request: FocusScoreRequest):
    """
    Calculate focus score for a completed session
    
    Args:
        request: Session completion data
        
    Returns:
        Focus score and analysis
    """
    try:
        # Use ML service for scoring
        final_score = ml_service.calculate_focus_score(request.dict())
        
        return {
            "focus_score": round(final_score, 2),
            "grade": "A" if final_score >= 90 else "B" if final_score >= 75 else "C" if final_score >= 60 else "D",
            "analysis": {
                "distraction_count": request.distractions,
                "completed": request.completed,
                "session_duration": request.session_duration,
                "time_of_day": request.time_of_day
            },
            "feedback": "Excellent focus!" if final_score >= 90 else 
                       "Good job!" if final_score >= 75 else 
                       "Room for improvement" if final_score >= 60 else 
                       "Try to minimize distractions"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/optimal-time/{user_id}")
async def get_optimal_study_time(user_id: str):
    """
    Predict optimal study times for a user based on historical data
    
    Args:
        user_id: User ID
        
    Returns:
        Recommended study times
    """
    try:
        # Fetch user history
        history = await db_service.get_user_sessions(user_id, limit=50)
        
        # Use ML service for prediction
        optimal_times = ml_service.predict_optimal_times(history)
        
        return {
            "user_id": user_id,
            "optimal_times": optimal_times,
            "avoid_times": [
                {
                    "time": "16:00-18:00",
                    "reason": "Low focus scores, high distraction rate"
                }
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/session-recommendation")
async def get_session_recommendation(user_id: str, current_time: Optional[str] = None):
    """
    Get AI recommendation for session duration and break intervals
    
    Args:
        user_id: User ID
        current_time: Current time (optional)
        
    Returns:
        Session recommendations
    """
    try:
        # TODO: Use ML model for personalized recommendations
        
        return {
            "recommended_duration": 25,
            "recommended_break": 5,
            "difficulty_level": "medium",
            "reasoning": "Based on your recent performance and time of day",
            "tips": [
                "Start with a clear goal for this session",
                "Keep your phone in another room",
                "Use noise-canceling headphones if available"
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
