from typing import Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, ConfigDict


class ResumeCreate(BaseModel):
    file_name: str
    raw_text: str
    version_label: str = "Master"
    is_primary: bool = False


class ResumeResponse(BaseModel):
    id: str
    user_id: str
    file_name: str
    file_path: Optional[str]
    raw_text: str
    parsed_json: Optional[Dict[str, Any]]
    version_label: str
    is_primary: bool
    is_tailored: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
