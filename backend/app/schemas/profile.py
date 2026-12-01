from typing import List, Optional, Any, Dict
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict


class SkillItem(BaseModel):
    name: str
    category: str = "General"
    years: float = 1.0


class WorkHistoryItem(BaseModel):
    company: str
    role: str
    start_date: str
    end_date: Optional[str] = "Present"
    highlights: List[str] = []


class EducationItem(BaseModel):
    institution: str
    degree: str
    year: Optional[str] = None


class ProfileUpdate(BaseModel):
    headline: Optional[str] = None
    summary: Optional[str] = None
    location: Optional[str] = None
    target_roles: List[str] = []
    target_salary_min: Optional[float] = None
    target_salary_currency: str = "USD"
    remote_preference: str = "any"
    skills: List[Dict[str, Any]] = []
    experience_years: float = 0.0
    work_history: List[Dict[str, Any]] = []
    education: List[Dict[str, Any]] = []
    certifications: List[Dict[str, Any]] = []


class ProfileResponse(BaseModel):
    id: str
    user_id: str
    headline: Optional[str]
    summary: Optional[str]
    location: Optional[str]
    target_roles: List[str]
    target_salary_min: Optional[float]
    target_salary_currency: str
    remote_preference: str
    skills: List[Dict[str, Any]]
    experience_years: float
    work_history: List[Dict[str, Any]]
    education: List[Dict[str, Any]]
    certifications: List[Dict[str, Any]]
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
