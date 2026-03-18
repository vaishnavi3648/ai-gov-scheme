from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from pydantic import BaseModel
from typing import Optional
import logging

from app.core.database import get_db
from app.core.security import get_current_user, get_admin_user
from app.models.user import User
from app.models.chat_message import AnalyticsEvent

router = APIRouter()
logger = logging.getLogger(__name__)


class EventPayload(BaseModel):
    event_type: str
    event_data: Optional[dict] = {}
    scheme_id: Optional[str] = None


@router.post("/event")
async def track_event(
    payload: EventPayload,
    request: Request,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    """Track analytics event"""
    event = AnalyticsEvent(
        user_id=current_user.id if current_user else None,
        event_type=payload.event_type,
        event_data=payload.event_data or {},
        scheme_id=payload.scheme_id,
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent"),
    )
    db.add(event)
    db.commit()
    return {"status": "tracked"}


@router.get("/summary")
async def get_analytics_summary(
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    """Get analytics summary for admin dashboard"""
    from app.models.scheme import Scheme

    top_schemes = db.query(
        Scheme.id, Scheme.title, Scheme.view_count
    ).order_by(desc(Scheme.view_count)).limit(10).all()

    event_counts = db.query(
        AnalyticsEvent.event_type,
        func.count(AnalyticsEvent.id).label("count")
    ).group_by(AnalyticsEvent.event_type).all()

    daily_events = db.query(
        func.date(AnalyticsEvent.created_at).label("date"),
        func.count(AnalyticsEvent.id).label("count")
    ).group_by(func.date(AnalyticsEvent.created_at)).order_by(
        func.date(AnalyticsEvent.created_at).desc()
    ).limit(30).all()

    return {
        "top_schemes": [
            {"id": s.id, "title": s.title, "view_count": s.view_count or 0}
            for s in top_schemes
        ],
        "event_counts": [
            {"event_type": e.event_type, "count": e.count}
            for e in event_counts
        ],
        "daily_events": [
            {"date": str(d.date), "count": d.count}
            for d in daily_events
        ],
    }
