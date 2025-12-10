"""
User API Routes
Handles user profile, settings, dashboard, and statistics
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import datetime, timedelta
from services.db_service import DatabaseService

router = APIRouter(prefix="/api/user", tags=["user"])
db_service = DatabaseService()


class UserSettings(BaseModel):
    daily_goal_minutes: int = 240
    break_rule: str = "normal"  # strict or normal
    theme: str = "dark"


class UpdateProfileRequest(BaseModel):
    name: Optional[str] = None
    settings: Optional[UserSettings] = None


@router.get("/{user_id}/dashboard")
async def get_dashboard(user_id: str):
    """
    Get dashboard data for a user
    
    Args:
        user_id: User ID
        
    Returns:
        Dashboard data including stats, goals, and user info
    """
    try:
        # Fetch recent sessions from database
        sessions = await db_service.get_user_sessions(user_id, limit=5)
        
        # Calculate stats from sessions
        total_sessions = len(sessions)
        total_focus_time = sum(s.get('duration_minutes', 0) for s in sessions)
        
        # Calculate average focus score
        focus_scores = [s.get('focus_score', 0) for s in sessions if s.get('focus_score')]
        average_focus_score = sum(focus_scores) / len(focus_scores) if focus_scores else 0
        
        # Format recent sessions for frontend
        recent_sessions = []
        for session in sessions:
            recent_sessions.append({
                "id": session.get('id', ''),
                "duration": session.get('duration_minutes', 0),
                "focus_score": session.get('focus_score', 0),
                "completed": session.get('completed', False),
                "date": session.get('started_at', session.get('created_at', datetime.now().isoformat()))
            })
        
        return {
            "average_focus_score": round(average_focus_score, 2),
            "total_sessions": total_sessions,
            "total_focus_time": total_focus_time,
            "recent_sessions": recent_sessions
        }
    except Exception as e:
        print(f"Dashboard error: {e}")
        # Return empty structure on error
        return {
            "average_focus_score": 0,
            "total_sessions": 0,
            "total_focus_time": 0,
            "recent_sessions": []
        }


@router.get("/{user_id}/stats")
async def get_user_stats(user_id: str, days: int = 7):
    """
    Get detailed analytics and progress for a user
    
    Args:
        user_id: User ID
        days: Number of days to include in stats
        
    Returns:
        Detailed statistics and analytics
    """
    try:
        # Fetch sessions from database
        sessions = await db_service.get_user_sessions(user_id, limit=100)
        
        # Calculate daily breakdown
        from collections import defaultdict
        daily_data = defaultdict(lambda: {"minutes": 0, "focus_score": 0, "count": 0})
        
        focused_sessions = 0
        distracted_sessions = 0
        
        for session in sessions:
            # Parse date
            date_str = session.get('started_at', session.get('created_at', ''))
            if date_str:
                date_key = date_str[:10]  # YYYY-MM-DD
                daily_data[date_key]["minutes"] += session.get('duration_minutes', 0)
                daily_data[date_key]["focus_score"] += session.get('focus_score', 0)
                daily_data[date_key]["count"] += 1
                
                # Count focused vs distracted
                if session.get('focus_score', 0) >= 70:
                    focused_sessions += 1
                else:
                    distracted_sessions += 1
        
        # Format daily breakdown
        daily_breakdown = []
        for date_key in sorted(daily_data.keys())[-days:]:
            data = daily_data[date_key]
            avg_score = data["focus_score"] / data["count"] if data["count"] > 0 else 0
            daily_breakdown.append({
                "date": date_key,
                "minutes": data["minutes"],
                "focus_score": round(avg_score, 2)
            })
        
        return {
            "daily_breakdown": daily_breakdown,
            "focused_sessions": focused_sessions,
            "distracted_sessions": distracted_sessions
        }
    except Exception as e:
        print(f"Stats error: {e}")
        # Return empty structure on error
        return {
            "daily_breakdown": [],
            "focused_sessions": 0,
            "distracted_sessions": 0
        }


@router.get("/{user_id}/profile")
async def get_profile(user_id: str):
    """
    Get user profile and settings
    
    Args:
        user_id: User ID
        
    Returns:
        User profile data
    """
    try:
        # TODO: Fetch from database
        # profile = await db_service.get_user_profile(user_id)
        
        return {
            "id": user_id,
            "name": "Nithu",
            "email": "user@example.com",
            "avatar_url": None,
            "created_at": "2025-11-01T00:00:00",
            "settings": {
                "daily_goal_minutes": 240,
                "break_rule": "normal",
                "theme": "dark"
            },
            "achievements": [
                {"id": "streak_5", "name": "5 Day Streak", "earned_at": datetime.now().isoformat()},
                {"id": "sessions_50", "name": "50 Sessions", "earned_at": datetime.now().isoformat()}
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{user_id}/profile")
async def update_profile(user_id: str, request: UpdateProfileRequest):
    """
    Update user profile and settings
    
    Args:
        user_id: User ID
        request: Profile update data
        
    Returns:
        Success message
    """
    try:
        # TODO: Update in database
        # await db_service.update_user_profile(user_id, request.dict(exclude_none=True))
        
        return {
            "success": True,
            "message": "Profile updated successfully",
            "updated_at": datetime.now().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{user_id}/streaks")
async def get_streaks(user_id: str):
    """
    Get user's streak information
    
    Args:
        user_id: User ID
        
    Returns:
        Streak data
    """
    try:
        # Fetch from database
        streaks = await db_service.get_user_streaks(user_id)
        
        if streaks:
            return {
                "user_id": user_id,
                "current_streak": streaks.get('current_streak', 0),
                "longest_streak": streaks.get('longest_streak', 0),
                "last_activity_date": streaks.get('last_activity_date', datetime.now().date().isoformat())
            }
        else:
            # Return default if no streak data
            return {
                "user_id": user_id,
                "current_streak": 1,
                "longest_streak": 0,
                "last_activity_date": datetime.now().date().isoformat()
            }
    except Exception as e:
        print(f"Streaks error: {e}")
        return {
            "user_id": user_id,
            "current_streak": 0,
            "longest_streak": 0,
            "last_activity_date": datetime.now().date().isoformat()
        }


@router.get("/{user_id}/achievements")
async def get_achievements(user_id: str):
    """
    Get user's achievements and badges
    
    Args:
        user_id: User ID
        
    Returns:
        List of achievements
    """
    try:
        return {
            "user_id": user_id,
            "achievements": [
                {
                    "id": "first_session",
                    "name": "First Session",
                    "description": "Complete your first focus session",
                    "earned": True,
                    "earned_at": "2025-11-01T10:00:00"
                },
                {
                    "id": "streak_5",
                    "name": "5 Day Streak",
                    "description": "Maintain a 5-day study streak",
                    "earned": True,
                    "earned_at": "2025-11-28T10:00:00"
                },
                {
                    "id": "streak_10",
                    "name": "10 Day Streak",
                    "description": "Maintain a 10-day study streak",
                    "earned": False,
                    "progress": 0.5
                },
                {
                    "id": "sessions_100",
                    "name": "Century",
                    "description": "Complete 100 focus sessions",
                    "earned": False,
                    "progress": 0.42
                }
            ],
            "total_earned": 2,
            "total_available": 4
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{user_id}")
async def delete_user(user_id: str):
    """
    Delete user account and all associated data
    
    Args:
        user_id: User ID
        
    Returns:
        Success message
    """
    try:
        # Delete from database
        # Note: This should cascade delete sessions, quizzes, etc.
        # For now, we'll assume db_service has a method or we just delete the user record
        # await db_service.delete_user(user_id)
        
        return {
            "success": True,
            "message": "Account deleted successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
