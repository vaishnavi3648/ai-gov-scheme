from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import Optional
from pydantic import BaseModel
import logging

from app.core.database import get_db
from app.core.security import get_admin_user
from app.models.user import User, UserRole
from app.models.scheme import Scheme, SchemeStatus
from app.models.chat_message import ChatMessage, AnalyticsEvent

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/stats")
async def get_admin_stats(
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    """Get admin dashboard statistics"""
    total_users = db.query(func.count(User.id)).scalar()
    total_schemes = db.query(func.count(Scheme.id)).scalar()
    active_schemes = db.query(func.count(Scheme.id)).filter(Scheme.status == SchemeStatus.ACTIVE).scalar()
    total_chats = db.query(func.count(ChatMessage.id)).scalar()
    total_views = db.query(func.sum(Scheme.view_count)).scalar() or 0

    # Recent activity
    recent_users = db.query(User).order_by(desc(User.created_at)).limit(5).all()
    recent_schemes = db.query(Scheme).order_by(desc(Scheme.created_at)).limit(5).all()

    # Category breakdown
    category_stats = db.query(
        Scheme.category,
        func.count(Scheme.id).label("count")
    ).group_by(Scheme.category).all()

    return {
        "overview": {
            "total_users": total_users,
            "total_schemes": total_schemes,
            "active_schemes": active_schemes,
            "total_chats": total_chats,
            "total_views": total_views,
        },
        "recent_users": [
            {
                "id": u.id,
                "email": u.email,
                "full_name": u.full_name,
                "role": u.role.value,
                "created_at": u.created_at.isoformat() if u.created_at else None
            }
            for u in recent_users
        ],
        "recent_schemes": [
            {
                "id": s.id,
                "title": s.title,
                "category": s.category.value if s.category else None,
                "status": s.status.value if s.status else None,
                "view_count": s.view_count,
                "created_at": s.created_at.isoformat() if s.created_at else None
            }
            for s in recent_schemes
        ],
        "category_breakdown": [
            {"category": r.category.value if r.category else "Other", "count": r.count}
            for r in category_stats
        ],
    }


@router.get("/users")
async def list_users(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    """List all users"""
    query = db.query(User)
    if search:
        query = query.filter(
            User.email.ilike(f"%{search}%") | User.full_name.ilike(f"%{search}%")
        )
    total = query.count()
    users = query.order_by(desc(User.created_at)).offset((page - 1) * limit).limit(limit).all()

    return {
        "users": [
            {
                "id": u.id,
                "email": u.email,
                "full_name": u.full_name,
                "role": u.role.value,
                "is_active": u.is_active,
                "preferred_language": u.preferred_language,
                "created_at": u.created_at.isoformat() if u.created_at else None,
                "last_login": u.last_login.isoformat() if u.last_login else None,
            }
            for u in users
        ],
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit,
    }


@router.put("/users/{user_id}/role")
async def update_user_role(
    user_id: str,
    role: str,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    """Update user role"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    try:
        user.role = UserRole(role)
        db.commit()
        return {"message": f"User role updated to {role}"}
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid role")


@router.put("/users/{user_id}/toggle")
async def toggle_user_active(
    user_id: str,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    """Toggle user active status"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = not user.is_active
    db.commit()
    return {"message": f"User {'activated' if user.is_active else 'deactivated'}", "is_active": user.is_active}


@router.get("/schemes")
async def admin_list_schemes(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    """Admin: list all schemes"""
    query = db.query(Scheme)
    if status:
        try:
            query = query.filter(Scheme.status == SchemeStatus(status))
        except ValueError:
            pass
    total = query.count()
    schemes = query.order_by(desc(Scheme.created_at)).offset((page - 1) * limit).limit(limit).all()

    return {
        "schemes": [
            {
                "id": s.id,
                "title": s.title,
                "category": s.category.value if s.category else None,
                "status": s.status.value if s.status else None,
                "is_featured": s.is_featured,
                "view_count": s.view_count,
                "ai_processed": s.ai_processed,
                "created_at": s.created_at.isoformat() if s.created_at else None,
            }
            for s in schemes
        ],
        "total": total,
        "page": page,
    }


@router.put("/schemes/{scheme_id}/featured")
async def toggle_featured(
    scheme_id: str,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    """Toggle scheme featured status"""
    scheme = db.query(Scheme).filter(Scheme.id == scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")
    scheme.is_featured = not scheme.is_featured
    db.commit()
    return {"is_featured": scheme.is_featured}


@router.put("/schemes/{scheme_id}/status")
async def update_scheme_status(
    scheme_id: str,
    status: str,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    """Update scheme status"""
    scheme = db.query(Scheme).filter(Scheme.id == scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")
    try:
        scheme.status = SchemeStatus(status)
        db.commit()
        return {"message": f"Status updated to {status}"}
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid status")


@router.delete("/schemes/{scheme_id}")
async def delete_scheme(
    scheme_id: str,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    """Delete a scheme"""
    scheme = db.query(Scheme).filter(Scheme.id == scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")
    db.delete(scheme)
    db.commit()
    return {"message": "Scheme deleted"}
