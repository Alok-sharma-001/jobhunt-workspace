from typing import List, Optional, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import or_
from fastapi import HTTPException, status
from app.models.job import JobListing
from app.schemas.job import JobCreate


class JobService:
    @staticmethod
    def create_job(db: Session, job_in: JobCreate) -> JobListing:
        job = JobListing(
            external_id=job_in.external_id,
            source_type=job_in.source_type,
            source_url=job_in.source_url,
            title=job_in.title,
            company_name=job_in.company_name,
            location=job_in.location,
            is_remote=job_in.is_remote,
            employment_type=job_in.employment_type,
            salary_min=job_in.salary_min,
            salary_max=job_in.salary_max,
            currency=job_in.currency,
            description=job_in.description,
            requirements=job_in.requirements,
            raw_payload=job_in.raw_payload,
            is_active=True
        )
        db.add(job)
        db.commit()
        db.refresh(job)
        return job

    @staticmethod
    def list_jobs(
        db: Session,
        q: Optional[str] = None,
        location: Optional[str] = None,
        is_remote: Optional[bool] = None,
        source_type: Optional[str] = None,
        limit: int = 50,
        offset: int = 0
    ) -> Tuple[int, List[JobListing]]:
        query = db.query(JobListing).filter(JobListing.is_active == True)

        if q:
            search = f"%{q}%"
            query = query.filter(
                or_(
                    JobListing.title.ilike(search),
                    JobListing.company_name.ilike(search),
                    JobListing.description.ilike(search)
                )
            )
        if location:
            query = query.filter(JobListing.location.ilike(f"%{location}%"))
        if is_remote is not None:
            query = query.filter(JobListing.is_remote == is_remote)
        if source_type:
            query = query.filter(JobListing.source_type == source_type)

        total = query.count()
        jobs = query.order_by(JobListing.discovered_at.desc()).offset(offset).limit(limit).all()
        return total, jobs

    @staticmethod
    def get_job(db: Session, job_id: str) -> JobListing:
        job = db.query(JobListing).filter(JobListing.id == job_id).first()
        if not job:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job listing not found.")
        return job
