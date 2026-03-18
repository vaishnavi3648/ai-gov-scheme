"""
File handling service - PDF extraction and Cloudinary upload
"""
import os
import logging
from typing import Optional, Tuple
from fastapi import UploadFile, HTTPException
import aiofiles
import uuid

logger = logging.getLogger(__name__)

ALLOWED_TYPES = {
    "application/pdf": "pdf",
    "text/plain": "txt",
    "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
}

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


async def extract_text_from_file(file: UploadFile) -> Tuple[str, str]:
    """
    Extract text from uploaded file.
    Returns (extracted_text, file_type)
    """
    content_type = file.content_type or ""
    file_type = ALLOWED_TYPES.get(content_type, "")

    if not file_type:
        # Try by extension
        if file.filename:
            ext = file.filename.rsplit(".", 1)[-1].lower()
            if ext in ["pdf", "txt", "doc", "docx"]:
                file_type = ext
            else:
                raise HTTPException(status_code=400, detail="Unsupported file type. Use PDF or TXT.")

    # Read file content
    file_bytes = await file.read()

    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large. Maximum size is 10MB.")

    if file_type == "pdf":
        return _extract_from_pdf(file_bytes), "pdf"
    elif file_type in ["txt"]:
        return file_bytes.decode("utf-8", errors="ignore"), "txt"
    else:
        return file_bytes.decode("utf-8", errors="ignore"), file_type


def _extract_from_pdf(file_bytes: bytes) -> str:
    """Extract text from PDF bytes"""
    text = ""

    # Try pdfplumber first (better quality)
    try:
        import pdfplumber
        import io
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n\n"
        if text.strip():
            return text.strip()
    except Exception as e:
        logger.warning(f"pdfplumber failed: {e}")

    # Fallback: PyPDF2
    try:
        import PyPDF2
        import io
        reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
        for page in reader.pages:
            text += page.extract_text() + "\n\n"
        return text.strip()
    except Exception as e:
        logger.error(f"PDF extraction failed: {e}")
        raise HTTPException(status_code=422, detail="Could not extract text from PDF. Please ensure it's not scanned/image-only.")


async def save_file_locally(file_bytes: bytes, filename: str) -> str:
    """Save file locally and return path"""
    os.makedirs("uploads", exist_ok=True)
    unique_name = f"{uuid.uuid4()}_{filename}"
    file_path = f"uploads/{unique_name}"

    async with aiofiles.open(file_path, "wb") as f:
        await f.write(file_bytes)

    return f"/uploads/{unique_name}"


async def upload_to_cloudinary(file_bytes: bytes, filename: str, folder: str = "schemes") -> Optional[str]:
    """Upload file to Cloudinary and return URL"""
    try:
        import cloudinary
        import cloudinary.uploader
        from app.core.config import settings

        if not settings.CLOUDINARY_CLOUD_NAME:
            return None

        cloudinary.config(
            cloud_name=settings.CLOUDINARY_CLOUD_NAME,
            api_key=settings.CLOUDINARY_API_KEY,
            api_secret=settings.CLOUDINARY_API_SECRET,
        )

        import io
        result = cloudinary.uploader.upload(
            io.BytesIO(file_bytes),
            folder=folder,
            public_id=f"{uuid.uuid4()}",
            resource_type="raw",
            format="pdf"
        )
        return result.get("secure_url")
    except Exception as e:
        logger.warning(f"Cloudinary upload failed: {e}")
        return None


async def handle_file_upload(file: UploadFile) -> dict:
    """Main file handling pipeline"""
    # Reset file position
    await file.seek(0)

    # Extract text
    text, file_type = await extract_text_from_file(file)

    # Save file locally (always)
    await file.seek(0)
    file_bytes = await file.read()
    local_path = await save_file_locally(file_bytes, file.filename or "document")

    # Try Cloudinary upload
    await file.seek(0)
    cloud_url = await upload_to_cloudinary(file_bytes, file.filename or "document")

    return {
        "text": text,
        "file_type": file_type,
        "file_url": cloud_url or local_path,
        "file_size": len(file_bytes),
        "filename": file.filename,
    }
