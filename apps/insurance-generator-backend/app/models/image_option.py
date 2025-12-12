from typing import TYPE_CHECKING

from sqlalchemy import Column, Enum, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.enums import AspectRatio, StylePreset

if TYPE_CHECKING:
    from app.models.image_request import ImageRequest


class ImageOption(Base):
    __tablename__ = "image_options"

    id = Column(Integer, primary_key=True, autoincrement=True)
    image_request_id = Column(Integer, ForeignKey("image_requests.id"), nullable=False)
    aspect_ratio = Column(Enum(AspectRatio), nullable=False)
    style_preset = Column(Enum(StylePreset), nullable=False)
    width = Column(Integer, nullable=True)
    height = Column(Integer, nullable=True)
    seed = Column(String(50), nullable=True)

    image_request = relationship("ImageRequest", back_populates="options")
