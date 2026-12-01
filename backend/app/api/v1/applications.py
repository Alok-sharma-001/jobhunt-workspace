from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.schemas.application import (
    ApplicationCreate,
    ApplicationStatusUpdate,
    ApplicationResponse
)
from app.services.application_service import ApplicationService

router = APIRouter(prefix="/applications", tags=["Applications Pipeline"])


@router.get("", response_model=List[ApplicationResponse])
def list_applications(
    status: Optional[str] = Query(None, description="Filter by status (SAVED, READY_TO_SUBMIT, SUBMITTED, etc.)"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return ApplicationService.list_applications(db, current_user.id, status)


@router.post("", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
def create_application(
    data: ApplicationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return ApplicationService.create_application(db, current_user.id, data)


@router.get("/{application_id}", response_model=ApplicationResponse)
def get_application(
    application_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return ApplicationService.get_application(db, current_user.id, application_id)


@router.patch("/{application_id}/status", response_model=ApplicationResponse)
def update_status(
    application_id: str,
    data: ApplicationStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return ApplicationService.update_status(db, current_user.id, application_id, data, actor_type="USER")


@router.post("/{application_id}/prepare-packet", response_model=ApplicationResponse)
def prepare_packet(
    application_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return ApplicationService.prepare_application_packet(db, current_user.id, application_id)
