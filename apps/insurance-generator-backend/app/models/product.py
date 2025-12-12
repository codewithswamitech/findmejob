from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import JSON, Column, DateTime, String
from sqlalchemy.orm import relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.product_snapshot import ProductSnapshot


class Product(Base):
    __tablename__ = "products"

    product_id = Column(String(100), primary_key=True)
    policy_number = Column(String(100), nullable=True, index=True)
    product_name = Column(String(255), nullable=False)
    product_type = Column(String(100), nullable=False)
    coverage_amount = Column(String(50), nullable=True)
    premium = Column(String(50), nullable=True)
    customer_name = Column(String(255), nullable=True)
    customer_email = Column(String(255), nullable=True)
    customer_phone = Column(String(50), nullable=True)
    product_metadata = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    snapshots = relationship("ProductSnapshot", back_populates="product", cascade="all, delete-orphan")
