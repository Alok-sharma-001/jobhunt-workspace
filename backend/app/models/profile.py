import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, Float, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base


class CandidateProfile(Base):
    __tablename__ = "candidate_profiles"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    headline = Column(String(255), nullable=True)
    summary = Column(Text, nullable=True)
    location = Column(String(255), nullable=True)
    target_roles = Column(JSON, default=list, nullable=False)
    target_salary_min = Column(Float, nullable=True)
    target_salary_currency = Column(String(3), default="USD", nullable=False)
    remote_preference = Column(String(20), default="any", nullable=False)  # remote, hybrid, onsite, any
    skills = Column(JSON, default=list, nullable=False)  # Verified skills list
    experience_years = Column(Float, default=0.0, nullable=False)
    work_history = Column(JSON, default=list, nullable=False)
    education = Column(JSON, default=list, nullable=False)
    certifications = Column(JSON, default=list, nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    user = relationship("User", back_populates="profile")
