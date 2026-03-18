from sqlalchemy import Column, String, Text, Boolean, DateTime, ForeignKey, JSON, Integer, Enum, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base
import uuid
import enum


class SchemeCategory(str, enum.Enum):
    AGRICULTURE = "Agriculture"
    EDUCATION = "Education"
    HEALTH = "Health"
    HOUSING = "Housing"
    EMPLOYMENT = "Employment"
    WOMEN = "Women & Child"
    SENIOR_CITIZEN = "Senior Citizen"
    SC_ST = "SC/ST Welfare"
    DISABILITY = "Disability"
    FINANCIAL = "Financial Inclusion"
    SKILL = "Skill Development"
    OTHER = "Other"


class SchemeStatus(str, enum.Enum):
    PROCESSING = "processing"
    ACTIVE = "active"
    INACTIVE = "inactive"
    DRAFT = "draft"


class Scheme(Base):
    __tablename__ = "schemes"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String(500), nullable=False, index=True)
    slug = Column(String(600), unique=True, nullable=False, index=True)
    original_text = Column(Text, nullable=True)
    summary = Column(Text, nullable=True)
    simple_explanation = Column(Text, nullable=True)
    eligibility_criteria = Column(JSON, nullable=True)  # List of criteria
    benefits = Column(JSON, nullable=True)  # List of benefits
    how_to_apply = Column(Text, nullable=True)
    documents_required = Column(JSON, nullable=True)
    category = Column(Enum(SchemeCategory), default=SchemeCategory.OTHER)
    ministry = Column(String(300), nullable=True)
    launch_date = Column(String(50), nullable=True)
    deadline = Column(String(50), nullable=True)
    status = Column(Enum(SchemeStatus), default=SchemeStatus.PROCESSING)
    is_featured = Column(Boolean, default=False)
    file_url = Column(Text, nullable=True)
    file_type = Column(String(50), nullable=True)  # pdf, text
    view_count = Column(Integer, default=0)
    language_translations = Column(JSON, default=dict)  # {"hi": "...", "ta": "..."}
    tags = Column(JSON, default=list)
    uploaded_by = Column(String, ForeignKey("users.id"), nullable=True)
    ai_processed = Column(Boolean, default=False)
    ai_confidence_score = Column(Float, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    uploaded_by_user = relationship("User", back_populates="schemes")
    chat_messages = relationship("ChatMessage", back_populates="scheme")

    def __repr__(self):
        return f"<Scheme {self.title}>"
