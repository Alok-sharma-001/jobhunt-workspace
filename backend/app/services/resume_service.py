import re
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.resume import ResumeDocument
from app.models.profile import CandidateProfile
from app.schemas.resume import ResumeCreate


class ResumeService:
    @staticmethod
    def extract_skills_heuristic(text: str) -> List[str]:
        """Deterministic skill extractor for standard technology keywords."""
        known_keywords = [
            "Python", "FastAPI", "Django", "Flask", "JavaScript", "TypeScript",
            "React", "Next.js", "Vue", "Node.js", "PostgreSQL", "MySQL",
            "Redis", "Docker", "Kubernetes", "AWS", "GCP", "Azure", "Git",
            "GraphQL", "REST", "CI/CD", "Linux", "Tailwind", "HTML", "CSS",
            "Java", "Go", "Golang", "C++", "Rust", "SQL", "MongoDB", "Celery",
            "Pandas", "NumPy", "TensorFlow", "PyTorch", "Microservices"
        ]
        found = set()
        for kw in known_keywords:
            pattern = r'\b' + re.escape(kw) + r'\b'
            if re.search(pattern, text, re.IGNORECASE):
                found.add(kw)
        return sorted(list(found))

    @staticmethod
    def create_resume(db: Session, user_id: str, data: ResumeCreate, file_path: Optional[str] = None) -> ResumeDocument:
        # If marked as primary, unmark others
        if data.is_primary:
            db.query(ResumeDocument).filter(ResumeDocument.user_id == user_id).update({"is_primary": False})

        extracted_skills = ResumeService.extract_skills_heuristic(data.raw_text)
        parsed_data = {
            "extracted_skills": extracted_skills,
            "word_count": len(data.raw_text.split()),
            "character_count": len(data.raw_text)
        }

        resume = ResumeDocument(
            user_id=user_id,
            file_name=data.file_name,
            file_path=file_path,
            raw_text=data.raw_text,
            parsed_json=parsed_data,
            version_label=data.version_label,
            is_primary=data.is_primary,
            is_tailored=False
        )
        db.add(resume)
        
        # Also auto-update candidate profile skills if profile has empty skills
        profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
        if profile and not profile.skills:
            profile.skills = [{"name": s, "category": "General", "years": 1.0} for s in extracted_skills]

        db.commit()
        db.refresh(resume)
        return resume

    @staticmethod
    def list_resumes(db: Session, user_id: str) -> List[ResumeDocument]:
        return db.query(ResumeDocument).filter(ResumeDocument.user_id == user_id).order_by(ResumeDocument.created_at.desc()).all()

    @staticmethod
    def get_resume(db: Session, user_id: str, resume_id: str) -> ResumeDocument:
        resume = db.query(ResumeDocument).filter(ResumeDocument.id == resume_id, ResumeDocument.user_id == user_id).first()
        if not resume:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume document not found.")
        return resume

    @staticmethod
    def set_primary_resume(db: Session, user_id: str, resume_id: str) -> ResumeDocument:
        resume = ResumeService.get_resume(db, user_id, resume_id)
        db.query(ResumeDocument).filter(ResumeDocument.user_id == user_id).update({"is_primary": False})
        resume.is_primary = True
        db.commit()
        db.refresh(resume)
        return resume
