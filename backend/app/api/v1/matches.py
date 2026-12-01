from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.schemas.match import JobMatchResponse
from app.services.matching_service import MatchingService

router = APIRouter(prefix="/matches", tags=["Matches & Recommendations"])


@router.get("", response_model=List[JobMatchResponse])
def get_matches(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return MatchingService.get_user_matches(db, current_user.id)


@router.post("/evaluate/{job_id}", response_model=JobMatchResponse)
def evaluate_job_match(
    job_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return MatchingService.evaluate_match(db, current_user.id, job_id)
