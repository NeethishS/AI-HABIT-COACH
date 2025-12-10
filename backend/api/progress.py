"""
Progress API Routes
Handles progress tracking, analytics, and insights
"""

from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from datetime import datetime, timedelta, date
from services.db_service import DatabaseService
from collections import defaultdict

router = APIRouter(prefix="/api/progress", tags=["progress"])
db_service = DatabaseService()


@router.get("/overview")
async def get_progress_overview(user_id: str = Query(..., description="User ID")):
    """
    Get comprehensive progress overview for a user
    
    Args:
        user_id: User ID
        
    Returns:
        Progress data including focus trends and summary
    """
    try:
        # Log start of request
        with open("debug_log.txt", "a", encoding="utf-8") as f:
            f.write(f"\n[{datetime.now()}] Request for user_id: {user_id}\n")

        # Fetch sessions from last 30 days
        sessions = await db_service.get_user_sessions(user_id, limit=200)
        
        with open("debug_log.txt", "a", encoding="utf-8") as f:
            f.write(f"Fetched {len(sessions)} sessions\n")
        
        # Calculate 30-day cutoff (timezone aware)
        from datetime import timezone
        cutoff_date = datetime.now(timezone.utc) - timedelta(days=30)
        
        # Filter and organize by date
        daily_data = defaultdict(lambda: {"minutes": 0, "sessions": 0})
        total_minutes = 0
        total_sessions = 0
        best_day_minutes = 0
        best_day_date = None
        
        valid_sessions_count = 0

        for session in sessions:
            # Parse session date
            date_str = session.get('started_at') or session.get('created_at')
            if not date_str:
                continue
                
            try:
                # Handle standard ISO format
                if 'T' in date_str:
                    session_date = datetime.fromisoformat(date_str.replace('Z', '+00:00'))
                else:
                    # Handle Postgres format (space separator)
                    session_date = datetime.fromisoformat(date_str.replace(' ', 'T').replace('Z', '+00:00'))
                
                # Check for timezone mismatch
                if session_date.tzinfo is not None and cutoff_date.tzinfo is None:
                    cutoff_date = cutoff_date.replace(tzinfo=session_date.tzinfo)
                
                if session_date >= cutoff_date:
                    valid_sessions_count += 1
                    
                    date_key = session_date.strftime('%Y-%m-%d')
                    minutes = session.get('duration_minutes', 0)
                    
                    daily_data[date_key]["minutes"] += minutes
                    daily_data[date_key]["sessions"] += 1
                    total_minutes += minutes
                    total_sessions += 1
                    
                    # Track best day
                    if daily_data[date_key]["minutes"] > best_day_minutes:
                        best_day_minutes = daily_data[date_key]["minutes"]
                        best_day_date = date_key
                        
            except Exception as e:
                with open("debug_log.txt", "a", encoding="utf-8") as f:
                    f.write(f"Error parsing date {date_str}: {e}\n")
                continue
        
        with open("debug_log.txt", "a", encoding="utf-8") as f:
            f.write(f"Valid sessions: {valid_sessions_count}\n")
        
        # Format focus trend (last 30 days)
        focus_trend = []
        for i in range(30):
            day = datetime.now() - timedelta(days=29-i)
            date_key = day.strftime('%Y-%m-%d')
            focus_trend.append({
                "date": date_key,
                "minutes": daily_data[date_key]["minutes"],
                "sessions": daily_data[date_key]["sessions"]
            })
        
        # Get streaks
        streaks = await db_service.get_user_streaks(user_id)
        
        # Calculate average
        avg_minutes_per_day = round(total_minutes / 30, 1) if total_minutes > 0 else 0
        
        return {
            "focus_trend": focus_trend,
            "summary": {
                "total_minutes_30d": total_minutes,
                "total_sessions_30d": total_sessions,
                "average_minutes_per_day": avg_minutes_per_day,
                "best_day": {
                    "date": best_day_date,
                    "minutes": best_day_minutes
                } if best_day_date else None,
                "current_streak": streaks.get('current_streak', 0) if streaks else 0,
                "longest_streak": streaks.get('longest_streak', 0) if streaks else 0
            }
        }
    except Exception as e:
        import traceback
        error_msg = f"Error in get_progress_overview: {str(e)}\n{traceback.format_exc()}"
        print(error_msg)
        with open("debug_log.txt", "a", encoding="utf-8") as f:
            f.write(error_msg + "\n")
        # Return safe defaults
        return {
            "focus_trend": [],
            "summary": {
                "total_minutes_30d": 0,
                "total_sessions_30d": 0,
                "average_minutes_per_day": 0,
                "best_day": None,
                "current_streak": 0,
                "longest_streak": 0
            }
        }
