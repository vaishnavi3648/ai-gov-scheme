from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.services.ai_processor import ai_service

router = APIRouter()


class SummarizeRequest(BaseModel):
    text: str
    max_length: Optional[int] = 500


class ExplainRequest(BaseModel):
    text: str


class TranslateRequest(BaseModel):
    text: str
    target_language: str


class EligibilityRequest(BaseModel):
    scheme_text: str
    age: Optional[int] = None
    annual_income: Optional[int] = None
    state: Optional[str] = None
    occupation: Optional[str] = None


@router.post("/summarize")
async def summarize_text(payload: SummarizeRequest):
    if len(payload.text.strip()) < 50:
        raise HTTPException(status_code=400, detail="Text too short to summarize")
    return {"summary": ai_service.summarize(payload.text, payload.max_length or 500)}


@router.post("/explain")
async def explain_text(payload: ExplainRequest):
    return {"explanation": ai_service.explain_simple(payload.text)}


@router.post("/translate")
async def translate_text(payload: TranslateRequest):
    translated = ai_service.translate(payload.text, payload.target_language)
    return {"translated": translated, "language": payload.target_language}


@router.post("/eligibility")
async def check_eligibility(payload: EligibilityRequest):
    profile = {
        "age": payload.age,
        "annual_income": payload.annual_income,
        "state": payload.state,
        "occupation": payload.occupation,
    }
    return ai_service.check_eligibility(payload.scheme_text, profile)


@router.get("/languages")
async def get_supported_languages():
    return {
        "languages": [
            {"code": "en", "name": "English", "native": "English"},
            {"code": "hi", "name": "Hindi", "native": "हिंदी"},
            {"code": "bn", "name": "Bengali", "native": "বাংলা"},
            {"code": "te", "name": "Telugu", "native": "తెలుగు"},
            {"code": "mr", "name": "Marathi", "native": "मराठी"},
            {"code": "ta", "name": "Tamil", "native": "தமிழ்"},
            {"code": "gu", "name": "Gujarati", "native": "ગુજરાતી"},
            {"code": "kn", "name": "Kannada", "native": "ಕನ್ನಡ"},
            {"code": "pa", "name": "Punjabi", "native": "ਪੰਜਾਬੀ"},
        ]
    }
