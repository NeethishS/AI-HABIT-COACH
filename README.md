# FocusForge 🎯

AI-powered habit and focus coach for students preparing for exams and placements.

## Features
- 🎯 Focus Session Mode (Pomodoro timer with AI monitoring)
- 🧠 Distraction Challenge Quiz (earn your breaks)
- 📊 Personalized Study Plan
- 📈 Focus & Discipline Scoring
- 📉 Progress Analytics Dashboard
- 🔥 Streak Counter
- ⏸️ Smart Break Mode
- 🎚️ Adaptive Difficulty

## Project Structure
```
AI Habit coach/
├── frontend/          # Next.js app (React-based web app)
│   ├── app/          # Next.js app directory
│   ├── components/   # Reusable UI components
│   ├── hooks/        # Custom React hooks
│   ├── lib/          # Utility libraries
│   └── package.json
├── backend/           # FastAPI server
│   ├── main.py       # Main API server
│   ├── requirements.txt
│   ├── .env.example  # Environment variables template
│   └── README.md
├── database/          # Supabase schema and documentation
│   └── schema.md     # Database schema definitions
├── docs/              # Project documentation
│   ├── DESIGN_SPEC.md
│   └── ORIGINAL_PROMPT.txt
├── .gitignore
└── README.md
```

## Setup

### Frontend
```bash
cd frontend
npm install
npm start
```

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # On Windows
# source venv/bin/activate  # On Linux/Mac
pip install -r requirements.txt
cp .env.example .env  # Configure your environment variables
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`
API Documentation: `http://localhost:8000/docs`

### Database
1. Create Supabase project at https://supabase.com
2. Follow instructions in `database/schema.md`
3. Update `backend/.env` with your Supabase credentials
4. Update `frontend/.env.local` with Supabase credentials (if needed)

## Next Steps
- Implement authentication
- Connect to Supabase
- Build ML distraction prediction model
- Add charts and analytics
- Implement quiz system
- Add notifications and widgets
