from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import JSON, Boolean, Column, DateTime, Enum, ForeignKey, Integer, Text
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.enums import PromptStatus

if TYPE_CHECKING:
    from app.models.image_request import ImageRequest
    from app.models.prompt_template import PromptTemplate


class PromptVersion(Base):
    __tablename__ = "prompt_versions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    template_id = Column(Integer, ForeignKey("prompt_templates.id"), nullable=False, index=True)
    version_number = Column(Integer, nullable=False)
    template_text = Column(Text, nullable=False)
    placeholders = Column(JSON, nullable=False)
    status = Column(Enum(PromptStatus), default=PromptStatus.DRAFT, nullable=False)
    is_current = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    published_at = Column(DateTime, nullable=True)

    template = relationship("PromptTemplate", back_populates="versions")
    image_requests = relationship("ImageRequest", back_populates="prompt_version")
