"""
FocusForge - AI Habit Coach Backend
FastAPI server for managing user sessions, focus tracking, and AI-powered insights
"""

from fastapi import FastAPI
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv
import sentry_sdk
from sentry_sdk.integrations.fastapi import FastApiIntegration
from sentry_sdk.integrations.starlette import StarletteIntegration

# Import API routers
from api.sessions import router as sessions_router
from api.quiz import router as quiz_router
from api.user import router as user_router
from api.predict import router as predict_router
from api.progress import router as progress_router
from api.chat import router as chat_router

# Load environment variables
load_dotenv()

# Initialize Sentry for error tracking
sentry_dsn = os.getenv("SENTRY_DSN")
if sentry_dsn:
    sentry_sdk.init(
        dsn=sentry_dsn,
        environment=os.getenv("SENTRY_ENVIRONMENT", "development"),
        traces_sample_rate=float(os.getenv("SENTRY_TRACES_SAMPLE_RATE", "1.0")),
        integrations=[
            FastApiIntegration(transaction_style="endpoint"),
            StarletteIntegration(transaction_style="endpoint"),
        ],
        # Set release version
        release=f"focusforge-backend@2.0.0",
        # Enable performance monitoring
        enable_tracing=True,
    )
    print("✅ Sentry error tracking initialized")
else:
    print("⚠️  Sentry DSN not found - error tracking disabled")

# Initialize FastAPI app
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Handle application startup and shutdown events"""
    # Startup
    print("=" * 50)
    print("🚀 FocusForge API Starting...")
    print("=" * 50)
    print(f"📚 Version: 2.0.0")
    print(f"🌐 Docs: http://localhost:8000/docs")
    print(f"🔧 Environment: {os.getenv('ENVIRONMENT', 'development')}")
    print("=" * 50)
    
    yield
    
    # Shutdown
    print("\n" + "=" * 50)
    print("👋 FocusForge API Shutting down...")
    print("=" * 50)

# Initialize FastAPI app
app = FastAPI(
    title="FocusForge API",
    description="AI-powered habit and focus coach for students",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS middleware for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",  # Next.js default port
        "http://localhost:3001",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(sessions_router)
app.include_router(quiz_router)
app.include_router(user_router)
app.include_router(predict_router)
app.include_router(progress_router)
app.include_router(chat_router)

# ============= Root Routes =============

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "online",
        "app": "FocusForge API",
        "version": "2.0.0",
        "message": "AI Habit Coach Backend is running",
        "docs": "/docs",
        "endpoints": {
            "sessions": "/api/session",
            "quiz": "/api/quiz",
            "user": "/api/user",
            "predictions": "/api/predict"
        }
    }

@app.get("/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "timestamp": "2025-11-28T10:14:00",
        "services": {
            "database": "ready",  # TODO: Check Supabase connection
            "ai": "ready",        # TODO: Check AI service
            "ml": "ready"         # TODO: Check ML models
        }
    }



# ============= Main =============

if __name__ == "__main__":
    import uvicorn
    
    # Run the server
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,  # Auto-reload on code changes
        log_level="info"
    )
