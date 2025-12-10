# FocusForge Backend

FastAPI server for the AI Habit Coach application.

## Setup

1. **Create virtual environment:**
```bash
python -m venv venv
```

2. **Activate virtual environment:**
```bash
# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

3. **Install dependencies:**
```bash
pip install -r requirements.txt
```

4. **Configure environment variables:**
```bash
# Copy the example file
cp .env.example .env

# Edit .env with your actual credentials
```

5. **Run the server:**
```bash
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`

## API Documentation

Once the server is running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Available Endpoints

### Dashboard
- `GET /api/user/{user_id}/dashboard` - Get user dashboard data

### Focus Sessions
- `POST /api/session/start` - Start a new focus session
- `POST /api/session/{session_id}/end` - End a focus session

### Quiz System
- `GET /api/quiz/generate` - Generate quiz questions
- `POST /api/quiz/submit` - Submit quiz answers

### Analytics
- `GET /api/user/{user_id}/stats` - Get user statistics and progress

### Profile
- `GET /api/user/{user_id}/profile` - Get user profile
- `PUT /api/user/{user_id}/profile` - Update user profile

## Next Steps

1. Connect to Supabase database
2. Implement authentication
3. Integrate AI for quiz generation
4. Add ML model for distraction detection
5. Implement real-time session monitoring
