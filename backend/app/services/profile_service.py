from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.profile import CandidateProfile
from app.schemas.profile import ProfileUpdate


class ProfileService:
    @staticmethod
    def get_or_create_profile(db: Session, user_id: str) -> CandidateProfile:
        profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
        if not profile:
            profile = CandidateProfile(
                user_id=user_id,
                headline="Job Seeker",
                target_roles=[],
                skills=[],
                experience_years=0.0
            )
            db.add(profile)
            db.commit()
            db.refresh(profile)
        return profile

    @staticmethod
    def update_profile(db: Session, user_id: str, update_data: ProfileUpdate) -> CandidateProfile:
        profile = ProfileService.get_or_create_profile(db, user_id)
        
        for field, value in update_data.model_dump(exclude_unset=True).items():
            setattr(profile, field, value)
            
        db.commit()
        db.refresh(profile)
        return profile
