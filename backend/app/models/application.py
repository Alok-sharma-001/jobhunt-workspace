import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base


class Application(Base):
    __tablename__ = "applications"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    job_id = Column(String(36), ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False)
    status = Column(
        String(50),
        default="SAVED",
        nullable=False
    )  # DISCOVERED, SAVED, PREPARING, READY_TO_SUBMIT, SUBMITTED, INTERVIEWING, OFFER, REJECTED, WITHDRAWN
    submission_type = Column(String(50), default="MANUAL_HANDOFF", nullable=False)  # MANUAL_HANDOFF, DIRECT_API
    tailored_resume_id = Column(String(36), ForeignKey("resumes.id", ondelete="SET NULL"), nullable=True)
    cover_letter = Column(Text, nullable=True)
    submission_packet = Column(JSON, nullable=True)
    submitted_at = Column(DateTime, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    user = relationship("User", back_populates="applications")
    job = relationship("JobListing", back_populates="applications")
    tailored_resume = relationship("ResumeDocument", foreign_keys=[tailored_resume_id])
    audit_logs = relationship("ApplicationAuditLog", back_populates="application", cascade="all, delete-orphan", order_by="desc(ApplicationAuditLog.created_at)")


class ApplicationAuditLog(Base):
    __tablename__ = "application_audit_logs"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    application_id = Column(String(36), ForeignKey("applications.id", ondelete="CASCADE"), nullable=False)
    from_status = Column(String(50), nullable=True)
    to_status = Column(String(50), nullable=False)
    actor_type = Column(String(20), nullable=False)  # USER, AGENT, WEBHOOK
    reason = Column(Text, nullable=False)
    metadata_json = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    application = relationship("Application", back_populates="audit_logs")
