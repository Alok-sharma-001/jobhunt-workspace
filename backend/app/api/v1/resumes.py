from typing import List
from fastapi import APIRouter, Depends, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.schemas.resume import ResumeResponse, ResumeCreate
from app.services.resume_service import ResumeService

router = APIRouter(prefix="/resumes", tags=["Resumes"])


@router.get("", response_model=List[ResumeResponse])
def list_resumes(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return ResumeService.list_resumes(db, current_user.id)


@router.post("/upload", response_model=ResumeResponse, status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(None),
    raw_text: str = Form(None),
    version_label: str = Form("Master"),
    is_primary: bool = Form(False),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    text_content = ""
    filename = "pasted_resume.txt"

    if file:
        filename = file.filename
        content = await file.read()
        try:
            text_content = content.decode("utf-8")
        except UnicodeDecodeError:
            text_content = content.decode("latin-1", errors="ignore")
    elif raw_text:
        text_content = raw_text

    create_data = ResumeCreate(
        file_name=filename,
        raw_text=text_content or "Empty resume content",
        version_label=version_label,
        is_primary=is_primary
    )
    return ResumeService.create_resume(db, current_user.id, create_data)


@router.get("/{resume_id}", response_model=ResumeResponse)
def get_resume(
    resume_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return ResumeService.get_resume(db, current_user.id, resume_id)


@router.post("/{resume_id}/set-primary", response_model=ResumeResponse)
def set_primary_resume(
    resume_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return ResumeService.set_primary_resume(db, current_user.id, resume_id)
