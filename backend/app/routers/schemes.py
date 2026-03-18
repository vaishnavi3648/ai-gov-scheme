from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query, Form
from sqlalchemy.orm import Session
from typing import Optional, List
from slugify import slugify
import logging
import uuid

from app.core.database import get_db
from app.core.security import get_current_active_user, get_current_user
from app.models.user import User
from app.models.scheme import Scheme, SchemeCategory, SchemeStatus
from app.services.file_handler import handle_file_upload
from app.services.ai_processor import ai_service

router = APIRouter()
logger = logging.getLogger(__name__)


def scheme_to_dict(scheme: Scheme, include_full: bool = False) -> dict:
    base = {
        "id": scheme.id,
        "title": scheme.title,
        "slug": scheme.slug,
        "summary": scheme.summary,
        "category": scheme.category.value if scheme.category else None,
        "ministry": scheme.ministry,
        "status": scheme.status.value if scheme.status else None,
        "is_featured": scheme.is_featured,
        "view_count": scheme.view_count,
        "tags": scheme.tags or [],
        "benefits": scheme.benefits or [],
        "eligibility_criteria": scheme.eligibility_criteria or [],
        "ai_processed": scheme.ai_processed,
        "created_at": scheme.created_at.isoformat() if scheme.created_at else None,
    }
    if include_full:
        base.update({
            "original_text": scheme.original_text,
            "simple_explanation": scheme.simple_explanation,
            "how_to_apply": scheme.how_to_apply,
            "documents_required": scheme.documents_required or [],
            "launch_date": scheme.launch_date,
            "deadline": scheme.deadline,
            "file_url": scheme.file_url,
            "language_translations": scheme.language_translations or {},
        })
    return base


@router.get("/")
async def list_schemes(
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=50),
    db: Session = Depends(get_db)
):
    """List all active schemes with pagination and search"""
    query = db.query(Scheme).filter(Scheme.status == SchemeStatus.ACTIVE)

    if search:
        query = query.filter(
            Scheme.title.ilike(f"%{search}%") |
            Scheme.summary.ilike(f"%{search}%") |
            Scheme.ministry.ilike(f"%{search}%")
        )

    if category and category != "All":
        try:
            cat = SchemeCategory(category)
            query = query.filter(Scheme.category == cat)
        except ValueError:
            pass

    total = query.count()
    schemes = query.order_by(Scheme.is_featured.desc(), Scheme.created_at.desc()) \
                   .offset((page - 1) * limit).limit(limit).all()

    return {
        "schemes": [scheme_to_dict(s) for s in schemes],
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit,
        "limit": limit,
    }


@router.get("/featured")
async def get_featured_schemes(db: Session = Depends(get_db)):
    """Get featured schemes for homepage"""
    schemes = db.query(Scheme).filter(
        Scheme.is_featured == True,
        Scheme.status == SchemeStatus.ACTIVE
    ).limit(6).all()
    return [scheme_to_dict(s) for s in schemes]


@router.get("/categories")
async def get_categories(db: Session = Depends(get_db)):
    """Get all categories with counts"""
    from sqlalchemy import func
    results = db.query(
        Scheme.category,
        func.count(Scheme.id).label("count")
    ).filter(Scheme.status == SchemeStatus.ACTIVE).group_by(Scheme.category).all()

    return [
        {"category": r.category.value if r.category else "Other", "count": r.count}
        for r in results
    ]


@router.get("/{scheme_id}")
async def get_scheme(
    scheme_id: str,
    lang: Optional[str] = Query("en"),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    """Get a single scheme by ID or slug"""
    scheme = db.query(Scheme).filter(
        (Scheme.id == scheme_id) | (Scheme.slug == scheme_id)
    ).first()

    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")

    # Increment view count
    scheme.view_count = (scheme.view_count or 0) + 1
    db.commit()

    result = scheme_to_dict(scheme, include_full=True)

    # Handle translation request
    if lang and lang != "en" and scheme.summary:
        translations = scheme.language_translations or {}
        if lang not in translations:
            translated = ai_service.translate(scheme.summary, lang)
            translations[lang] = translated
            scheme.language_translations = translations
            db.commit()
        result["translated_summary"] = translations.get(lang, scheme.summary)
        result["current_language"] = lang

    return result


@router.post("/upload")
async def upload_scheme(
    file: UploadFile = File(...),
    title: str = Form(...),
    category: Optional[str] = Form("Other"),
    ministry: Optional[str] = Form(None),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Upload a scheme document and process with AI"""
    # Handle file
    file_data = await handle_file_upload(file)
    text = file_data["text"]

    if not text or len(text.strip()) < 50:
        raise HTTPException(status_code=422, detail="Could not extract sufficient text from file")

    # AI processing
    logger.info(f"Processing scheme: {title}")
    summary = ai_service.summarize(text)
    simple_explanation = ai_service.explain_simple(text)
    eligibility = ai_service.extract_eligibility_criteria(text)
    benefits = ai_service.extract_benefits(text)

    # Generate unique slug
    base_slug = slugify(title)
    slug = base_slug
    counter = 1
    while db.query(Scheme).filter(Scheme.slug == slug).first():
        slug = f"{base_slug}-{counter}"
        counter += 1

    # Determine category
    try:
        scheme_category = SchemeCategory(category)
    except ValueError:
        scheme_category = SchemeCategory.OTHER

    scheme = Scheme(
        title=title,
        slug=slug,
        original_text=text[:50000],  # Store first 50k chars
        summary=summary,
        simple_explanation=simple_explanation,
        eligibility_criteria=eligibility,
        benefits=benefits,
        category=scheme_category,
        ministry=ministry,
        file_url=file_data["file_url"],
        file_type=file_data["file_type"],
        uploaded_by=current_user.id,
        status=SchemeStatus.ACTIVE if current_user.role.value == "admin" else SchemeStatus.ACTIVE,
        ai_processed=True,
    )

    db.add(scheme)
    db.commit()
    db.refresh(scheme)

    logger.info(f"Scheme uploaded: {scheme.id}")
    return {
        "message": "Scheme uploaded and processed successfully",
        "scheme": scheme_to_dict(scheme, include_full=True)
    }


@router.post("/text")
async def upload_scheme_text(
    title: str = Form(...),
    text: str = Form(...),
    category: Optional[str] = Form("Other"),
    ministry: Optional[str] = Form(None),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Upload scheme as plain text"""
    if len(text.strip()) < 50:
        raise HTTPException(status_code=400, detail="Text too short")

    summary = ai_service.summarize(text)
    simple_explanation = ai_service.explain_simple(text)
    eligibility = ai_service.extract_eligibility_criteria(text)
    benefits = ai_service.extract_benefits(text)

    base_slug = slugify(title)
    slug = base_slug
    counter = 1
    while db.query(Scheme).filter(Scheme.slug == slug).first():
        slug = f"{base_slug}-{counter}"
        counter += 1

    try:
        scheme_category = SchemeCategory(category)
    except ValueError:
        scheme_category = SchemeCategory.OTHER

    scheme = Scheme(
        title=title,
        slug=slug,
        original_text=text[:50000],
        summary=summary,
        simple_explanation=simple_explanation,
        eligibility_criteria=eligibility,
        benefits=benefits,
        category=scheme_category,
        ministry=ministry,
        file_type="text",
        uploaded_by=current_user.id,
        status=SchemeStatus.ACTIVE,
        ai_processed=True,
    )
    db.add(scheme)
    db.commit()
    db.refresh(scheme)

    return {"message": "Scheme added successfully", "scheme": scheme_to_dict(scheme, include_full=True)}


@router.post("/{scheme_id}/translate")
async def translate_scheme(
    scheme_id: str,
    target_language: str = Form(...),
    db: Session = Depends(get_db)
):
    """Translate a scheme to target language"""
    scheme = db.query(Scheme).filter(Scheme.id == scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")

    translations = scheme.language_translations or {}

    if target_language not in translations and scheme.summary:
        translated_summary = ai_service.translate(scheme.summary, target_language)
        translated_explanation = ai_service.translate(scheme.simple_explanation or "", target_language) if scheme.simple_explanation else ""

        translations[target_language] = {
            "summary": translated_summary,
            "simple_explanation": translated_explanation,
        }
        scheme.language_translations = translations
        db.commit()

    return {
        "language": target_language,
        "translated": translations.get(target_language, {}),
        "original": {"summary": scheme.summary, "simple_explanation": scheme.simple_explanation}
    }


@router.post("/{scheme_id}/eligibility")
async def check_eligibility(
    scheme_id: str,
    age: Optional[int] = Form(None),
    annual_income: Optional[int] = Form(None),
    state: Optional[str] = Form(None),
    occupation: Optional[str] = Form(None),
    db: Session = Depends(get_db)
):
    """Check eligibility for a scheme"""
    scheme = db.query(Scheme).filter(Scheme.id == scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")

    user_profile = {
        "age": age,
        "annual_income": annual_income,
        "state": state,
        "occupation": occupation,
    }

    text = scheme.original_text or scheme.summary or ""
    result = ai_service.check_eligibility(text, user_profile)
    return result
