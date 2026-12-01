from typing import Optional
from datetime import datetime
from pydantic import BaseModel, ConfigDict


class NotificationResponse(BaseModel):
    id: str
    user_id: str
    title: str
    message: str
    level: str
    category: str
    is_read: bool
    action_url: Optional[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
