"""
Focus Sessions API Routes
Handles starting, ending, and tracking focus sessions
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timedelta
from services.db_service import DatabaseService
from services.ai_service import AIService

router = APIRouter(prefix="/api/session", tags=["sessions"])
db_service = DatabaseService()
ai_service = AIService()


class StartSessionRequest(BaseModel):
    user_id: str
    duration_minutes: int = 25


class EndSessionRequest(BaseModel):
    focus_score: float
    completed: bool = True
    duration_minutes: Optional[int] = None


class SessionResponse(BaseModel):
    session_id: str
    user_id: str
    duration_minutes: int
    started_at: str
    status: str


@router.post("/start", response_model=SessionResponse)
async def start_session(request: StartSessionRequest):
    """
    Start a new focus session
    
    Args:
        request: Session start parameters
        
    Returns:
        Session details including session_id
    """
    try:
        from datetime import datetime
        import uuid
        
        session_id = str(uuid.uuid4())
        started_at = datetime.now().isoformat()
        
        session_data = {
            "id": session_id,
            "user_id": request.user_id,
            "duration_minutes": request.duration_minutes,
            "started_at": started_at,
            "completed": False,
            "focus_score": None
        }
        
        # Save to database
        created_session = await db_service.create_session(session_data)
        
        return {
            "session_id": created_session["id"],
            "user_id": created_session["user_id"],
            "duration_minutes": created_session["duration_minutes"],
            "started_at": created_session["started_at"],
            "status": "active"
        }
    except Exception as e:
        print(f"Error starting session: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{session_id}/end")
async def end_session(session_id: str, request: EndSessionRequest):
    """
    End a focus session and record results
    
    Args:
        session_id: ID of the session to end
        request: Session end data including focus score
        
    Returns:
        Updated session details
    """
    try:
        from datetime import datetime
        import time
        start_time = time.time()
        
        ended_at = datetime.now().isoformat()
        
        session_data = {
            "completed": request.completed,
            "focus_score": request.focus_score,
            "ended_at": ended_at
        }
        
        # Update duration if provided
        if request.duration_minutes is not None:
            session_data["duration_minutes"] = request.duration_minutes
            
        # Generate AI Feedback
        try:
            # Prepare data for feedback generation
            feedback_context = {
                "duration_minutes": session_data.get("duration_minutes", 25),
                "focus_score": request.focus_score,
                "completed": request.completed
            }
            feedback = await ai_service.generate_session_feedback(feedback_context)
            session_data["feedback"] = feedback
        except Exception as e:
            print(f"Feedback error: {e}")
            with open("feedback_error.txt", "w") as f:
                f.write(str(e))
            # Don't fail the request, just skip feedback
        
        # Update in database
        t1 = time.time()
        updated_session = await db_service.update_session(session_id, session_data)
        t2 = time.time()
        print(f"⏱️ Update session took: {t2 - t1:.4f}s")
        
        # Update daily stats
        try:
            # Get user's sessions for today to recalculate stats
            # We fetch a bit more to be safe, then filter in python if needed, 
            # or we could trust the frontend to send current stats, but recalculating is safer
            # For now, let's just increment the stats based on this session
            
            # Fetch current stats for today
            t3 = time.time()
            today_stats = await db_service.get_user_stats(updated_session["user_id"], days=1)
            t4 = time.time()
            print(f"⏱️ Fetch stats took: {t4 - t3:.4f}s")
            current_stats = today_stats[0] if today_stats else {}
            
            # Use the actual duration (from request or updated session)
            duration_to_add = request.duration_minutes if request.duration_minutes is not None else updated_session.get("duration_minutes", 25)
            
            new_total_minutes = current_stats.get("total_minutes", 0) + duration_to_add
            new_sessions_completed = current_stats.get("sessions_completed", 0) + 1
            
            # Simple average for focus score
            current_score = current_stats.get("focus_score", 0)
            new_score = request.focus_score
            if current_score:
                avg_score = (current_score * current_stats.get("sessions_completed", 0) + new_score) / new_sessions_completed
            else:
                avg_score = new_score
                
            await db_service.update_daily_stats(updated_session["user_id"], {
                "total_minutes": new_total_minutes,
                "sessions_completed": new_sessions_completed,
                "focus_score": avg_score
            })
            t5 = time.time()
            print(f"⏱️ Update stats took: {t5 - t4:.4f}s")
            print(f"✅ Updated daily stats for user {updated_session['user_id']}")
        except Exception as e:
            print(f"⚠️ Failed to update daily stats: {e}")

        # Update streaks
        try:
            t6 = time.time()
            current_streaks = await db_service.get_user_streaks(updated_session["user_id"])
            
            today = datetime.now().date()
            today_str = today.isoformat()
            
            if not current_streaks:
                # First ever session
                new_streak_data = {
                    "current_streak": 1,
                    "longest_streak": 1,
                    "last_activity_date": today_str
                }
            else:
                last_activity = current_streaks.get("last_activity_date")
                current_streak = current_streaks.get("current_streak", 0)
                longest_streak = current_streaks.get("longest_streak", 0)
                
                if last_activity == today_str:
                    # Already active today, don't increment
                    new_streak_data = {
                        "current_streak": current_streak,
                        "longest_streak": longest_streak,
                        "last_activity_date": today_str
                    }
                else:
                    # Check if last activity was yesterday
                    last_date = datetime.fromisoformat(last_activity).date() if last_activity else None
                    yesterday = today - timedelta(days=1)
                    
                    if last_date == yesterday:
                        # Increment streak
                        new_current = current_streak + 1
                        new_streak_data = {
                            "current_streak": new_current,
                            "longest_streak": max(longest_streak, new_current),
                            "last_activity_date": today_str
                        }
                    else:
                        # Streak broken
                        new_streak_data = {
                            "current_streak": 1,
                            "longest_streak": longest_streak,
                            "last_activity_date": today_str
                        }
            
            await db_service.update_streak(updated_session["user_id"], new_streak_data)
            t7 = time.time()
            print(f"⏱️ Update streaks took: {t7 - t6:.4f}s")
            print(f"✅ Updated streaks for user {updated_session['user_id']}")
            
        except Exception as e:
            print(f"⚠️ Failed to update streaks: {e}")
        
        return {
            "success": True,
            "message": "Session ended successfully",
            "feedback": session_data.get("feedback"),
            "data": {
                "session_id": session_id,
                "completed": updated_session.get("completed"),
                "focus_score": updated_session.get("focus_score"),
                "ended_at": updated_session.get("ended_at")
            }
        }
    except Exception as e:
        print(f"Error ending session: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{session_id}")
async def get_session(session_id: str):
    """
    Get details of a specific session
    
    Args:
        session_id: ID of the session
        
    Returns:
        Session details
    """
    try:
        # Fetch from database
        session = await db_service.get_session(session_id)
        
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
            
        return {
            "session_id": session["id"],
            "user_id": session["user_id"],
            "duration_minutes": session["duration_minutes"],
            "focus_score": session.get("focus_score"),
            "completed": session.get("completed"),
            "started_at": session["started_at"],
            "ended_at": session.get("ended_at")
        }
    except Exception as e:
        raise HTTPException(status_code=404, detail="Session not found")


@router.post("/{session_id}/pause")
async def pause_session(session_id: str):
    """
    Pause an active session
    
    Args:
        session_id: ID of the session to pause
        
    Returns:
        Updated session status
    """
    try:
        print(f"⏸️ Pausing session: {session_id}")
        # Update in database
        paused_at = datetime.now().isoformat()
        await db_service.update_session(session_id, {
            "status": "paused",
            "paused_at": paused_at
        })
        
        print(f"✅ Session paused: {session_id}")
        return {
            "success": True,
            "session_id": session_id,
            "status": "paused",
            "paused_at": paused_at
        }
    except Exception as e:
        print(f"❌ Error pausing session: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{session_id}/resume")
async def resume_session(session_id: str):
    """
    Resume a paused session
    
    Args:
        session_id: ID of the session to resume
        
    Returns:
        Updated session status
    """
    try:
        # Update in database
        resumed_at = datetime.now().isoformat()
        await db_service.update_session(session_id, {
            "status": "active",
            "resumed_at": resumed_at
        })
        
        return {
            "success": True,
            "session_id": session_id,
            "status": "active",
            "resumed_at": resumed_at
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
