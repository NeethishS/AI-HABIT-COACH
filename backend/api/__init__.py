"""
API Routes Package
Contains all API endpoint modules
"""

from .sessions import router as sessions_router
from .quiz import router as quiz_router
from .user import router as user_router
from .predict import router as predict_router

__all__ = [
    "sessions_router",
    "quiz_router",
    "user_router",
    "predict_router"
]
