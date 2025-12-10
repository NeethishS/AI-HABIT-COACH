"""
Database Service
Handles all database operations with Supabase
"""

import os
from typing import Optional, Dict, List, Any
from datetime import datetime, date, timedelta
from dotenv import load_dotenv
from supabase import create_client, Client

# Load environment variables
load_dotenv()

# ============= Global Supabase Client =============

# Initialize Supabase client
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

# Create global Supabase client that can be imported by other modules
supabase: Client = None

if SUPABASE_URL:
    try:
        # Prefer Service Role Key for backend operations to bypass RLS
        key_to_use = SUPABASE_SERVICE_ROLE_KEY if SUPABASE_SERVICE_ROLE_KEY else SUPABASE_KEY
        
        if key_to_use:
            supabase = create_client(SUPABASE_URL, key_to_use)
            if SUPABASE_SERVICE_ROLE_KEY:
                print("✅ Supabase client initialized with Service Role Key")
            else:
                print("⚠️  Supabase client initialized with Anon Key - RLS policies may block operations")
        else:
            print("⚠️  Supabase keys not found in .env file")
    except Exception as e:
        print(f"❌ Error initializing Supabase client: {e}")
        supabase = None
else:
    print("⚠️  Supabase URL not found in .env file")


# ============= Database Service Class =============

class DatabaseService:
    """Service for database operations"""
    
    def __init__(self):
        """Initialize database connection"""
        self.client = supabase
        
        if not self.client:
            print("⚠️  Warning: DatabaseService initialized without Supabase client")
    
    # ============= User Operations =============
    
    async def get_user(self, user_id: str) -> Optional[Dict]:
        """Get user by ID"""
        if not self.client:
            return None
            
        try:
            result = self.client.table("users").select("*").eq("id", user_id).execute()
            return result.data[0] if result.data else None
        except Exception as e:
            print(f"Error getting user: {e}")
            return None
    
    async def create_user(self, user_data: Dict) -> Dict:
        """Create a new user"""
        if not self.client:
            return user_data
            
        try:
            result = self.client.table("users").insert(user_data).execute()
            return result.data[0]
        except Exception as e:
            print(f"Error creating user: {e}")
            return user_data
    
    async def update_user(self, user_id: str, user_data: Dict) -> Dict:
        """Update user information"""
        if not self.client:
            return user_data
            
        try:
            result = self.client.table("users").update(user_data).eq("id", user_id).execute()
            return result.data[0]
        except Exception as e:
            print(f"Error updating user: {e}")
            return user_data

    async def get_user_sessions(self, user_id: str, limit: int = 10) -> List[Dict]:
        """Get recent sessions for a user"""
        if not self.client:
            return []

        try:
            result = self.client.table("sessions")\
                .select("*")\
                .eq("user_id", user_id)\
                .order("created_at", desc=True)\
                .limit(limit)\
                .execute()
            
            return [self._map_session_from_db(s) for s in result.data] if result.data else []
        except Exception as e:
            print(f"Error getting user sessions: {e}")
            return []

    async def create_session(self, session_data: Dict) -> Dict:
        """Create a new session"""
        if not self.client:
            return session_data
            
        try:
            result = self.client.table("sessions").insert(session_data).execute()
            return result.data[0]
        except Exception as e:
            print(f"Error creating session: {e}")
            raise e

    async def update_session(self, session_id: str, session_data: Dict) -> Dict:
        """Update a session"""
        if not self.client:
            return session_data
            
        try:
            result = self.client.table("sessions").update(session_data).eq("id", session_id).execute()
            return result.data[0]
        except Exception as e:
            print(f"Error updating session: {e}")
            raise e

    async def get_session(self, session_id: str) -> Optional[Dict]:
        """Get session by ID"""
        if not self.client:
            return None
            
        try:
            result = self.client.table("sessions").select("*").eq("id", session_id).execute()
            return result.data[0] if result.data else None
        except Exception as e:
            print(f"Error getting session: {e}")
            return None

    def _map_session_from_db(self, session: Dict) -> Dict:
        """Map DB session to API format if needed"""
        # Currently 1:1 mapping, but good for future extensibility
        return session
    
    # ============= Quiz Operations =============
    
    async def save_quiz_result(self, result_data: Dict) -> Dict:
        """Save a quiz result"""
        if not self.client:
            return result_data
            
        try:
            # Filter data for quiz_scores table (it only has user_id, score, created_at)
            # We lose topic, accuracy, etc. due to schema limitations
            filtered_data = {
                "user_id": result_data.get("user_id"),
                "score": result_data.get("score")
            }
            
            result = self.client.table("quiz_scores").insert(filtered_data).execute()
            return result.data[0]
        except Exception as e:
            print(f"Error saving quiz result: {e}")
            return result_data
    
    async def get_quiz_history(self, user_id: str, limit: int = 10) -> List[Dict]:
        """Get quiz attempt history for a user"""
        if not self.client:
            return []
            
        try:
            # Use quiz_scores table
            result = self.client.table("quiz_scores")\
                .select("*")\
                .eq("user_id", user_id)\
                .order("created_at", desc=True)\
                .limit(limit)\
                .execute()
            return result.data
        except Exception as e:
            print(f"Error getting quiz history: {e}")
            return []
    
    # ============= Stats Operations =============
    
    async def get_user_stats(self, user_id: str, days: int = 7) -> List[Dict]:
        """Get user statistics for the specified number of days"""
        if not self.client:
            return []
            
        try:
            end_date = date.today()
            start_date = end_date - timedelta(days=days)
            result = self.client.table("user_stats")\
                .select("*")\
                .eq("user_id", user_id)\
                .gte("date", start_date.isoformat())\
                .lte("date", end_date.isoformat())\
                .execute()
            return result.data
        except Exception as e:
            print(f"Error getting user stats: {e}")
            return []
    
    async def update_daily_stats(self, user_id: str, stats_data: Dict) -> Dict:
        """Update or create daily stats for a user"""
        if not self.client:
            return stats_data
            
        try:
            result = self.client.table("user_stats").upsert({
                "user_id": user_id,
                "date": date.today().isoformat(),
                **stats_data
            }).execute()
            return result.data[0]
        except Exception as e:
            print(f"Error updating daily stats: {e}")
            return stats_data
    
    # ============= Streak Operations =============
    
    async def get_user_streaks(self, user_id: str) -> Optional[Dict]:
        """Get user's streak information"""
        if not self.client:
            return None
            
        try:
            result = self.client.table("streaks")\
                .select("*")\
                .eq("user_id", user_id)\
                .execute()
            return result.data[0] if result.data else None
        except Exception as e:
            print(f"Error getting user streaks: {e}")
            return None
    
    async def update_streak(self, user_id: str, streak_data: Dict) -> Dict:
        """Update user's streak"""
        if not self.client:
            return streak_data
            
        try:
            result = self.client.table("streaks").upsert({
                "user_id": user_id,
                **streak_data
            }).execute()
            return result.data[0]
        except Exception as e:
            print(f"Error updating streak: {e}")
            return streak_data
    
    # ============= Settings Operations =============
    
    async def get_user_settings(self, user_id: str) -> Optional[Dict]:
        """Get user settings"""
        if not self.client:
            return None
            
        try:
            result = self.client.table("user_settings")\
                .select("*")\
                .eq("user_id", user_id)\
                .execute()
            return result.data[0] if result.data else None
        except Exception as e:
            print(f"Error getting user settings: {e}")
            return None
    
    async def update_user_settings(self, user_id: str, settings_data: Dict) -> Dict:
        """Update user settings"""
        if not self.client:
            return settings_data
            
        try:
            result = self.client.table("user_settings").upsert({
                "user_id": user_id,
                **settings_data
            }).execute()
            return result.data[0]
        except Exception as e:
            print(f"Error updating user settings: {e}")
            return settings_data
