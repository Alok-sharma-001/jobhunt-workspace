from typing import List, Optional, Any, Dict
from datetime import datetime
from pydantic import BaseModel, ConfigDict


class JobCreate(BaseModel):
    external_id: Optional[str] = None
    source_type: str = "manual"
    source_url: str
    title: str
    company_name: str
    location: Optional[str] = None
    is_remote: bool = False
    employment_type: str = "Full-time"
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    currency: str = "USD"
    description: str
    requirements: List[str] = []
    raw_payload: Optional[Dict[str, Any]] = None


class JobResponse(BaseModel):
    id: str
    external_id: Optional[str]
    source_type: str
    source_url: str
    title: str
    company_name: str
    location: Optional[str]
    is_remote: bool
    employment_type: str
    salary_min: Optional[float]
    salary_max: Optional[float]
    currency: str
    description: str
    requirements: List[str]
    discovered_at: datetime
    is_active: bool

    model_config = ConfigDict(from_attributes=True)


class JobListResponse(BaseModel):
    total: int
    items: List[JobResponse]
