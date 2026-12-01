from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, ConfigDict
from app.schemas.job import JobResponse


class JobMatchResponse(BaseModel):
    id: str
    job_id: str
    user_id: str
    overall_score: float
    skill_match_score: float
    experience_match_score: float
    title_match_score: float
    matching_skills: List[str]
    missing_skills: List[str]
    match_rationale: str
    assessed_at: datetime
    job: Optional[JobResponse] = None

    model_config = ConfigDict(from_attributes=True)
