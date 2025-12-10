# FocusForge - Complete Project Structure

## 📁 Directory Tree

```
AI Habit Coach/
│
├── 📂 frontend/                    # Next.js Web Application
│   ├── 📂 app/                    # Next.js App Router
│   │   ├── dashboard/             # Dashboard page
│   │   ├── focus/                 # Focus session page
│   │   ├── login/                 # Login page
│   │   ├── profile/               # Profile page
│   │   ├── progress/              # Progress analytics page
│   │   ├── quiz/                  # Quiz page
│   │   ├── globals.css            # Global styles
│   │   ├── layout.tsx             # Root layout
│   │   └── page.tsx               # Home page
│   │
│   ├── 📂 components/             # React Components
│   │   ├── 📂 ui/                # shadcn/ui components (45+ components)
│   │   ├── Navbar.tsx             # Navigation bar
│   │   ├── QuizCard.tsx           # Quiz card component
│   │   ├── ScoreCard.tsx          # Score display card
│   │   └── Timer.tsx              # Countdown timer
│   │
│   ├── 📂 hooks/                  # Custom React Hooks
│   │   ├── use-toast.ts           # Toast notifications
│   │   └── useTimer.ts            # Timer logic
│   │
│   ├── 📂 lib/                    # Utility Libraries
│   │   ├── ai.ts                  # AI helper functions
│   │   ├── api.js                 # ✨ Backend API client
│   │   ├── supabaseClient.js      # ✨ Supabase auth connector
│   │   └── utils.ts               # Utility functions
│   │
│   ├── .env.local                 # Environment variables (create this)
│   ├── package.json               # Dependencies
│   ├── tailwind.config.ts         # Tailwind configuration
│   └── tsconfig.json              # TypeScript configuration
│
├── 📂 backend/                    # FastAPI Server
│   ├── 📂 api/                    # ✨ API Route Modules
│   │   ├── __init__.py            # API package init
│   │   ├── predict.py             # ML prediction endpoints
│   │   ├── quiz.py                # Quiz endpoints
│   │   ├── sessions.py            # Session management endpoints
│   │   └── user.py                # User endpoints
│   │
│   ├── 📂 services/               # ✨ Business Logic Layer
│   │   ├── __init__.py            # Services package init
│   │   ├── ai_service.py          # AI/LLM integration
│   │   ├── db_service.py          # Database operations
│   │   └── ml_service.py          # ML model predictions
│   │
│   ├── 📂 models/                 # ✨ ML Models
│   │   ├── .gitkeep               # Keep directory in git
│   │   ├── README.md              # Model documentation
│   │   ├── distraction_model.pkl  # (To be trained)
│   │   └── scaler.pkl             # (To be trained)
│   │
│   ├── .env                       # Environment variables (create this)
│   ├── .env.example               # Environment template
│   ├── main.py                    # ✨ Main FastAPI app
│   ├── README.md                  # Backend documentation
│   └── requirements.txt           # Python dependencies
│
├── 📂 database/                   # Database Documentation
│   └── schema.md                  # Supabase schema & SQL
│
├── 📂 docs/                       # Project Documentation
│   ├── DESIGN_SPEC.md             # UI/UX specifications
│   ├── ORIGINAL_PROMPT.txt        # Original requirements
│   └── RESTRUCTURING_SUMMARY.md   # Restructuring notes
│
├── .gitignore                     # Git ignore rules
└── README.md                      # Main project README
```

## 🎯 Key Features by Module

### Frontend (`/frontend`)

**Pages:**
- 🏠 **Home/Dashboard** - Overview, focus scores, quick actions
- ⏱️ **Focus Session** - Pomodoro timer with AI monitoring
- 📝 **Quiz** - Break challenge questions
- 📊 **Progress** - Analytics and insights
- 👤 **Profile** - User settings and preferences
- 🔐 **Login** - Authentication

**Components:**
- Timer with pause/resume
- Score cards with animations
- Quiz interface
- Navigation bar
- 45+ shadcn/ui components

**Libraries:**
- `api.js` - Complete backend API client
- `supabaseClient.js` - Auth & database connector
- Custom hooks for timer and state management

### Backend (`/backend`)

**API Routes (`/api`):**
- 📍 **sessions.py** - Start, end, pause, resume sessions
- 📍 **quiz.py** - Generate questions, submit answers
- 📍 **user.py** - Dashboard, stats, profile, achievements
- 📍 **predict.py** - Distraction detection, focus scoring

**Services (`/services`):**
- 🔧 **db_service.py** - Supabase database operations
- 🤖 **ai_service.py** - OpenAI/Gemini integration
- 🧠 **ml_service.py** - ML model predictions

**Models (`/models`):**
- Distraction detection model (to be trained)
- Feature scaler for normalization

## 🔌 API Endpoints

### Sessions
- `POST /api/session/start` - Start focus session
- `POST /api/session/{id}/end` - End session
- `POST /api/session/{id}/pause` - Pause session
- `POST /api/session/{id}/resume` - Resume session
- `GET /api/session/{id}` - Get session details

### Quiz
- `POST /api/quiz/generate` - Generate quiz questions
- `POST /api/quiz/submit` - Submit answers
- `GET /api/quiz/history/{user_id}` - Get quiz history
- `GET /api/quiz/topics` - Get available topics

### User
- `GET /api/user/{id}/dashboard` - Dashboard data
- `GET /api/user/{id}/stats` - Analytics & stats
- `GET /api/user/{id}/profile` - User profile
- `PUT /api/user/{id}/profile` - Update profile
- `GET /api/user/{id}/streaks` - Streak information
- `GET /api/user/{id}/achievements` - Achievements

### Predictions
- `POST /api/predict/distraction` - Detect distraction
- `POST /api/predict/focus-score` - Calculate focus score
- `GET /api/predict/optimal-time/{user_id}` - Optimal study times
- `POST /api/predict/session-recommendation` - Session recommendations

## 🗄️ Database Schema

### Tables (Supabase)
1. **users** - User accounts
2. **user_settings** - User preferences
3. **focus_sessions** - Study sessions
4. **quiz_attempts** - Quiz history
5. **user_stats** - Daily statistics
6. **streaks** - Streak tracking

See `database/schema.md` for complete SQL schema.

## 🔐 Environment Variables

### Frontend (`.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Backend (`.env`)
```env
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
OPENAI_API_KEY=your_openai_key
GOOGLE_API_KEY=your_google_gemini_key
ENVIRONMENT=development
SECRET_KEY=your_secret_key
```

## 🚀 Quick Start

### 1. Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your credentials
uvicorn main:app --reload
```

### 2. Frontend Setup
```bash
cd frontend
npm install
# Create .env.local with your variables
npm run dev
```

### 3. Database Setup
1. Create Supabase project
2. Run SQL from `database/schema.md`
3. Update `.env` files

## 📊 Architecture

```
┌─────────────┐
│   Frontend  │  Next.js + React
│  (Port 3000)│  
└──────┬──────┘
       │
       │ HTTP/REST
       │
┌──────▼──────┐
│   Backend   │  FastAPI + Python
│  (Port 8000)│  
└──────┬──────┘
       │
       ├─────────┐
       │         │
┌──────▼──────┐ │
│  Supabase   │ │
│  Database   │ │
└─────────────┘ │
                │
       ┌────────▼────────┐
       │  AI Services    │
       │  OpenAI/Gemini  │
       └─────────────────┘
```

## ✅ What's Implemented

- ✅ Complete backend API structure
- ✅ All API endpoints with mock data
- ✅ Frontend API client
- ✅ Supabase client setup
- ✅ Database schema
- ✅ Service layer architecture
- ✅ ML service structure
- ✅ Comprehensive documentation

## ⏳ To Be Implemented

- ⏳ Connect backend to Supabase
- ⏳ Implement authentication flow
- ⏳ Train ML models
- ⏳ Integrate AI for quiz generation
- ⏳ Connect frontend to backend
- ⏳ Add real-time features
- ⏳ Implement distraction detection

## 📚 Documentation

- **Backend API**: http://localhost:8000/docs (Swagger UI)
- **Backend Setup**: `backend/README.md`
- **Database Schema**: `database/schema.md`
- **Design Specs**: `docs/DESIGN_SPEC.md`
- **ML Models**: `backend/models/README.md`

---

**Built with ❤️ for focused studying**
