# 🎯 Quick Reference Guide

## 📂 Project Structure at a Glance

```
AI Habit Coach/
│
├── frontend/          ← Next.js App (Port 3000)
│   ├── app/          ← Pages
│   ├── components/   ← UI Components
│   ├── hooks/        ← Custom Hooks
│   └── lib/          ← ✨ API & Auth Clients
│
├── backend/          ← FastAPI Server (Port 8000)
│   ├── api/          ← ✨ Route Modules (19 endpoints)
│   ├── services/     ← ✨ Business Logic
│   ├── models/       ← ✨ ML Models
│   └── main.py       ← ✨ App Entry Point
│
├── database/         ← Supabase Schema
├── docs/             ← Documentation
├── .gitignore        ← Git Rules
└── README.md         ← Main README
```

## 🚀 Quick Start Commands

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload
```
**→** http://localhost:8000/docs

### Frontend
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```
**→** http://localhost:3000

## 📡 API Endpoints (19 Total)

### Sessions (5)
```
POST   /api/session/start
POST   /api/session/{id}/end
POST   /api/session/{id}/pause
POST   /api/session/{id}/resume
GET    /api/session/{id}
```

### Quiz (4)
```
POST   /api/quiz/generate
POST   /api/quiz/submit
GET    /api/quiz/history/{user_id}
GET    /api/quiz/topics
```

### User (6)
```
GET    /api/user/{id}/dashboard
GET    /api/user/{id}/stats
GET    /api/user/{id}/profile
PUT    /api/user/{id}/profile
GET    /api/user/{id}/streaks
GET    /api/user/{id}/achievements
```

### Predictions (4)
```
POST   /api/predict/distraction
POST   /api/predict/focus-score
GET    /api/predict/optimal-time/{user_id}
POST   /api/predict/session-recommendation
```

## 💻 Code Examples

### Frontend - Using API Client
```javascript
import api from '@/lib/api';

// Start session
const session = await api.session.start('user_123', 25);

// Get dashboard
const data = await api.user.getDashboard('user_123');

// Generate quiz
const quiz = await api.quiz.generate('medium');
```

### Frontend - Using Supabase
```javascript
import { auth, db } from '@/lib/supabaseClient';

// Sign in
await auth.signIn('email@example.com', 'password');

// Get profile
const profile = await db.getUserProfile(userId);
```

### Backend - Using Services
```python
from services.ai_service import AIService
from services.ml_service import MLService

ai = AIService()
ml = MLService()

# Generate quiz
questions = await ai.generate_quiz_questions('medium')

# Predict distraction
prediction = ml.predict_distraction(session_data)
```

## 🗂️ File Counts

| Category | Count |
|----------|-------|
| **Backend API Routes** | 5 files |
| **Backend Services** | 4 files |
| **Frontend Lib Files** | 5 files |
| **Documentation** | 4 files |
| **Total New Files** | 15+ |

## 📋 Environment Variables

### Backend `.env`
```env
SUPABASE_URL=
SUPABASE_KEY=
OPENAI_API_KEY=
GOOGLE_API_KEY=
ENVIRONMENT=development
SECRET_KEY=
```

### Frontend `.env.local`
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `README.md` | Main overview |
| `backend/README.md` | Backend setup |
| `database/schema.md` | SQL schema |
| `docs/DESIGN_SPEC.md` | UI/UX specs |
| `docs/PROJECT_STRUCTURE.md` | Complete guide |
| `docs/RESTRUCTURING_SUMMARY.md` | Changes & usage |
| `backend/models/README.md` | ML models |

## ✅ What's Ready

- ✅ 19 API endpoints
- ✅ Complete service layer
- ✅ Frontend API client
- ✅ Supabase integration
- ✅ ML service structure
- ✅ Database schema
- ✅ Full documentation

## ⏳ Next Steps

1. **Setup Database** → Create Supabase project
2. **Configure .env** → Add credentials
3. **Test Backend** → Visit /docs
4. **Connect Frontend** → Test API calls
5. **Train Models** → ML predictions

## 🔗 Quick Links

- **Backend API Docs**: http://localhost:8000/docs
- **Frontend App**: http://localhost:3000
- **Health Check**: http://localhost:8000/health
- **Supabase**: https://supabase.com

---

**Need help? Check `docs/PROJECT_STRUCTURE.md` for detailed guide!**
