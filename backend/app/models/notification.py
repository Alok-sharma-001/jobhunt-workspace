import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    level = Column(String(20), default="INFO", nullable=False)  # INFO, SUCCESS, WARNING, ACTION_REQUIRED
    category = Column(String(50), default="JOB_MATCH", nullable=False)  # JOB_MATCH, STATUS_CHANGE, ACTION_REQUIRED, EMAIL_DETECTED
    is_read = Column(Boolean, default=False, nullable=False)
    action_url = Column(String(512), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    user = relationship("User", back_populates="notifications")
