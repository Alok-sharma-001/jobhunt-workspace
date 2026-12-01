import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, Boolean, Float, DateTime, JSON
from sqlalchemy.orm import relationship
from app.database import Base


class JobListing(Base):
    __tablename__ = "jobs"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    external_id = Column(String(255), nullable=True, index=True)
    source_type = Column(String(50), nullable=False, index=True)  # greenhouse, lever, adzuna, manual
    source_url = Column(Text, nullable=False)
    title = Column(String(255), nullable=False, index=True)
    company_name = Column(String(255), nullable=False, index=True)
    location = Column(String(255), nullable=True)
    is_remote = Column(Boolean, default=False, nullable=False)
    employment_type = Column(String(50), default="Full-time", nullable=False)
    salary_min = Column(Float, nullable=True)
    salary_max = Column(Float, nullable=True)
    currency = Column(String(3), default="USD", nullable=False)
    description = Column(Text, nullable=False)
    requirements = Column(JSON, default=list, nullable=False)
    discovered_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    raw_payload = Column(JSON, nullable=True)

    matches = relationship("JobMatch", back_populates="job", cascade="all, delete-orphan")
    applications = relationship("Application", back_populates="job", cascade="all, delete-orphan")
