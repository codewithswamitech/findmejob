from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import JSON, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.image_request import ImageRequest
    from app.models.product import Product


class ProductSnapshot(Base):
    __tablename__ = "product_snapshots"

    id = Column(Integer, primary_key=True, autoincrement=True)
    product_id = Column(String(100), ForeignKey("products.product_id"), nullable=False, index=True)
    snapshot_data = Column(JSON, nullable=False)
    snapshot_hash = Column(String(64), nullable=False, index=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    product = relationship("Product", back_populates="snapshots")
    image_requests = relationship("ImageRequest", back_populates="product_snapshot")
