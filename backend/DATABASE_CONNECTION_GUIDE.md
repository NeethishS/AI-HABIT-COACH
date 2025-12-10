# Using the Supabase Database Connection

## ✅ What Was Implemented

The `backend/services/db_service.py` file now has:

1. **Global Supabase Client** - Can be imported anywhere in the backend
2. **Active Database Operations** - All methods are now functional
3. **Error Handling** - Graceful fallbacks if Supabase is not configured
4. **Environment Variables** - Loads from `.env` file

## 🔌 Global Supabase Client

### Importing the Client

You can now import the global `supabase` client from anywhere in your backend:

```python
from services.db_service import supabase

# Use the client directly
result = supabase.table("users").select("*").execute()
```

### Using the DatabaseService Class

Or use the DatabaseService class for organized operations:

```python
from services.db_service import DatabaseService

db = DatabaseService()

# Get user
user = await db.get_user("user_123")

# Create session
session = await db.create_session({
    "user_id": "user_123",
    "duration_minutes": 25,
    "started_at": "2025-11-28T10:00:00"
})

# Get user stats
stats = await db.get_user_stats("user_123", days=7)
```

## 📋 Environment Setup

### 1. Create `.env` file in `backend/` directory

```bash
cd backend
cp .env.example .env
```

### 2. Add your Supabase credentials to `.env`

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key-here
OPENAI_API_KEY=your-openai-key
GOOGLE_API_KEY=your-google-key
ENVIRONMENT=development
SECRET_KEY=your-secret-key
```

### 3. Get Supabase Credentials

1. Go to https://supabase.com
2. Create a new project (or use existing)
3. Go to **Settings** → **API**
4. Copy:
   - **Project URL** → `SUPABASE_URL`
   - **anon/public key** → `SUPABASE_KEY`

## 🚀 Testing the Connection

### Option 1: Start the Backend

```bash
cd backend
uvicorn main:app --reload
```

**Look for this message:**
```
✅ Supabase client initialized successfully
```

**Or if credentials are missing:**
```
⚠️  Supabase credentials not found in .env file
```

### Option 2: Test in Python

Create a test file `backend/test_db.py`:

```python
from services.db_service import supabase, DatabaseService
import asyncio

async def test_connection():
    # Test global client
    if supabase:
        print("✅ Global supabase client is available")
        
        # Try a simple query
        try:
            result = supabase.table("users").select("*").limit(1).execute()
            print(f"✅ Database query successful: {len(result.data)} rows")
        except Exception as e:
            print(f"❌ Database query failed: {e}")
    else:
        print("❌ Supabase client not initialized")
    
    # Test DatabaseService
    db = DatabaseService()
    user = await db.get_user("test_user_id")
    print(f"User query result: {user}")

if __name__ == "__main__":
    asyncio.run(test_connection())
```

Run it:
```bash
python test_db.py
```

## 📊 Available Database Methods

### User Operations
- `get_user(user_id)` - Get user by ID
- `create_user(user_data)` - Create new user
- `update_user(user_id, user_data)` - Update user

### Session Operations
- `create_session(session_data)` - Create focus session
- `get_session(session_id)` - Get session by ID
- `update_session(session_id, session_data)` - Update session
- `get_user_sessions(user_id, limit)` - Get user's sessions

### Quiz Operations
- `save_quiz_attempt(quiz_data)` - Save quiz attempt
- `get_quiz_history(user_id, limit)` - Get quiz history

### Stats Operations
- `get_user_stats(user_id, days)` - Get user statistics
- `update_daily_stats(user_id, stats_data)` - Update daily stats

### Streak Operations
- `get_user_streaks(user_id)` - Get streak information
- `update_streak(user_id, streak_data)` - Update streak

### Settings Operations
- `get_user_settings(user_id)` - Get user settings
- `update_user_settings(user_id, settings_data)` - Update settings

## 🔧 Error Handling

All methods include error handling:

```python
async def get_user(self, user_id: str) -> Optional[Dict]:
    if not self.client:
        return None  # Graceful fallback
        
    try:
        result = self.client.table("users").select("*").eq("id", user_id).execute()
        return result.data[0] if result.data else None
    except Exception as e:
        print(f"Error getting user: {e}")
        return None  # Returns None on error
```

## 💡 Usage Examples

### Example 1: Create User and Session

```python
from services.db_service import DatabaseService

db = DatabaseService()

# Create user
user = await db.create_user({
    "email": "user@example.com",
    "name": "John Doe"
})

# Create session
session = await db.create_session({
    "user_id": user["id"],
    "duration_minutes": 25,
    "started_at": datetime.now().isoformat(),
    "completed": False
})
```

### Example 2: Update Session and Stats

```python
# End session
await db.update_session(session_id, {
    "completed": True,
    "focus_score": 85.5,
    "ended_at": datetime.now().isoformat()
})

# Update daily stats
await db.update_daily_stats(user_id, {
    "total_minutes": 25,
    "sessions_completed": 1,
    "focus_score": 85.5
})
```

### Example 3: Get Analytics

```python
# Get last 7 days of stats
stats = await db.get_user_stats(user_id, days=7)

# Get current streak
streak = await db.get_user_streaks(user_id)

# Get recent sessions
sessions = await db.get_user_sessions(user_id, limit=10)
```

## ⚠️ Important Notes

1. **Environment Variables**: Make sure `.env` file exists with valid credentials
2. **Database Schema**: Run the SQL from `database/schema.md` in Supabase first
3. **Error Handling**: All methods return None/empty on error, check logs for details
4. **Async Methods**: All database methods are async, use `await`
5. **Global Client**: The `supabase` variable is initialized once at module load

## 🔗 Next Steps

1. ✅ Create Supabase project
2. ✅ Run SQL schema from `database/schema.md`
3. ✅ Add credentials to `.env`
4. ✅ Test connection
5. ✅ Start using database methods in your API routes

---

**The database connection is now fully functional! 🎉**
