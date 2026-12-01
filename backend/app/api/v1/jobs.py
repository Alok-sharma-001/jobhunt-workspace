from typing import Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.job import JobCreate, JobResponse, JobListResponse
from app.services.job_service import JobService

router = APIRouter(prefix="/jobs", tags=["Jobs"])


@router.get("", response_model=JobListResponse)
def list_jobs(
    q: Optional[str] = Query(None, description="Search term for title, company, or description"),
    location: Optional[str] = Query(None, description="Location filter"),
    is_remote: Optional[bool] = Query(None, description="Filter for remote roles"),
    source_type: Optional[str] = Query(None, description="Source type filter (greenhouse, lever, etc.)"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    total, items = JobService.list_jobs(
        db=db,
        q=q,
        location=location,
        is_remote=is_remote,
        source_type=source_type,
        limit=limit,
        offset=offset
    )
    return {"total": total, "items": items}


@router.post("", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(job_in: JobCreate, db: Session = Depends(get_db)):
    return JobService.create_job(db, job_in)


@router.get("/{job_id}", response_model=JobResponse)
def get_job(job_id: str, db: Session = Depends(get_db)):
    return JobService.get_job(db, job_id)
