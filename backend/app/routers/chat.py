from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Optional, List
from pydantic import BaseModel
import uuid
import logging

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.scheme import Scheme
from app.models.chat_message import ChatMessage
from app.services.ai_processor import ai_service

router = APIRouter()
logger = logging.getLogger(__name__)


class ChatRequest(BaseModel):
    question: str
    scheme_id: Optional[str] = None
    session_id: Optional[str] = None
    language: Optional[str] = "en"


class GeneralChatRequest(BaseModel):
    question: str
    session_id: Optional[str] = None
    language: Optional[str] = "en"


@router.post("/ask")
async def ask_question(
    payload: ChatRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    session_id = payload.session_id or str(uuid.uuid4())
    scheme_context = ""
    scheme = None

    if payload.scheme_id:
        scheme = db.query(Scheme).filter(
            (Scheme.id == payload.scheme_id) | (Scheme.slug == payload.scheme_id)
        ).first()
        if scheme:
            scheme_context = scheme.original_text or scheme.summary or ""

    history = db.query(ChatMessage).filter(
        ChatMessage.session_id == session_id
    ).order_by(ChatMessage.created_at.asc()).limit(20).all()

    conversation_history = [{"role": m.role, "content": m.content} for m in history]

    response = ai_service.generate_chat_response(
        question=payload.question,
        scheme_context=scheme_context,
        conversation_history=conversation_history,
        language=payload.language or "en"
    )

    if payload.language and payload.language != "en":
        response = ai_service.translate(response, payload.language)

    user_msg = ChatMessage(
        user_id=current_user.id if current_user else None,
        scheme_id=scheme.id if scheme else None,
        session_id=session_id,
        role="user",
        content=payload.question,
        language=payload.language or "en"
    )
    bot_msg = ChatMessage(
        user_id=current_user.id if current_user else None,
        scheme_id=scheme.id if scheme else None,
        session_id=session_id,
        role="assistant",
        content=response,
        language=payload.language or "en"
    )
    db.add(user_msg)
    db.add(bot_msg)
    db.commit()

    return {"response": response, "session_id": session_id}


@router.post("/general")
async def general_chat(
    payload: GeneralChatRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    session_id = payload.session_id or str(uuid.uuid4())

    schemes = db.query(Scheme).filter(
        Scheme.summary.ilike(f"%{payload.question[:30]}%")
    ).limit(3).all()

    context = "\n\n".join([f"Scheme: {s.title}\n{s.summary or ''}" for s in schemes]) if schemes else (
        "I help Indian citizens understand government schemes like PM-KISAN, "
        "Ayushman Bharat, PM Awas Yojana, MUDRA Loan, Skill India, and many more."
    )

    history = db.query(ChatMessage).filter(
        ChatMessage.session_id == session_id
    ).order_by(ChatMessage.created_at.asc()).limit(10).all()

    response = ai_service.generate_chat_response(
        question=payload.question,
        scheme_context=context,
        conversation_history=[{"role": m.role, "content": m.content} for m in history],
        language=payload.language or "en"
    )

    if payload.language and payload.language != "en":
        response = ai_service.translate(response, payload.language)

    db.add(ChatMessage(user_id=current_user.id if current_user else None,
                       session_id=session_id, role="user",
                       content=payload.question, language=payload.language or "en"))
    db.add(ChatMessage(user_id=current_user.id if current_user else None,
                       session_id=session_id, role="assistant",
                       content=response, language=payload.language or "en"))
    db.commit()

    return {"response": response, "session_id": session_id}


@router.get("/history/{session_id}")
async def get_chat_history(session_id: str, db: Session = Depends(get_db)):
    messages = db.query(ChatMessage).filter(
        ChatMessage.session_id == session_id
    ).order_by(ChatMessage.created_at.asc()).limit(50).all()
    return [{"id": m.id, "role": m.role, "content": m.content,
             "created_at": m.created_at.isoformat() if m.created_at else None}
            for m in messages]
