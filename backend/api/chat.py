"""
Chat API Routes
Handles chat interactions with the AI assistant
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Optional, Any
from services.ai_service import AIService
from services.db_service import DatabaseService

router = APIRouter(prefix="/api/chat", tags=["chat"])
ai_service = AIService()
db_service = DatabaseService()

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[Dict[str, Any]]] = []
    user_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str

@router.post("", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Chat with the AI assistant
    """
    try:
        context = {}
        if request.user_id:
            # Fetch user context
            user = await db_service.get_user(request.user_id)
            streaks = await db_service.get_user_streaks(request.user_id)
            stats = await db_service.get_user_stats(request.user_id, days=30)
            
            context = {
                "user": user,
                "streaks": streaks,
                "stats": stats
            }
            
        response = await ai_service.chat_with_gemini(request.message, request.history, context)
        return ChatResponse(response=response)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
