from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import JSON, Column, DateTime, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.enums import ImageStatus

if TYPE_CHECKING:
    from app.models.image_asset import ImageAsset
    from app.models.image_option import ImageOption
    from app.models.product_snapshot import ProductSnapshot
    from app.models.prompt_version import PromptVersion


class ImageRequest(Base):
    __tablename__ = "image_requests"

    id = Column(Integer, primary_key=True, autoincrement=True)
    job_id = Column(String(100), unique=True, nullable=False, index=True)
    product_snapshot_id = Column(Integer, ForeignKey("product_snapshots.id"), nullable=False)
    prompt_version_id = Column(Integer, ForeignKey("prompt_versions.id"), nullable=True)
    user_prompt = Column(Text, nullable=True)
    prompt_used = Column(Text, nullable=False)
    masked_output = Column(JSON, nullable=True)
    status = Column(Enum(ImageStatus), default=ImageStatus.PENDING, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    completed_at = Column(DateTime, nullable=True)

    product_snapshot = relationship("ProductSnapshot", back_populates="image_requests")
    prompt_version = relationship("PromptVersion", back_populates="image_requests")
    options = relationship("ImageOption", back_populates="image_request", cascade="all, delete-orphan")
    assets = relationship("ImageAsset", back_populates="image_request", cascade="all, delete-orphan")
