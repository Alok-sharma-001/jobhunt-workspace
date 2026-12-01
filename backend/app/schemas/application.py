from typing import Optional, Dict, Any, List
from datetime import datetime
from pydantic import BaseModel, ConfigDict
from app.schemas.job import JobResponse


class ApplicationCreate(BaseModel):
    job_id: str
    submission_type: str = "MANUAL_HANDOFF"
    notes: Optional[str] = None


class ApplicationStatusUpdate(BaseModel):
    status: str
    reason: str
    notes: Optional[str] = None


class ApplicationAuditLogResponse(BaseModel):
    id: str
    application_id: str
    from_status: Optional[str]
    to_status: str
    actor_type: str
    reason: str
    metadata_json: Optional[Dict[str, Any]]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ApplicationResponse(BaseModel):
    id: str
    user_id: str
    job_id: str
    status: str
    submission_type: str
    tailored_resume_id: Optional[str]
    cover_letter: Optional[str]
    submission_packet: Optional[Dict[str, Any]]
    submitted_at: Optional[datetime]
    notes: Optional[str]
    created_at: datetime
    updated_at: datetime
    job: Optional[JobResponse] = None
    audit_logs: List[ApplicationAuditLogResponse] = []

    model_config = ConfigDict(from_attributes=True)
