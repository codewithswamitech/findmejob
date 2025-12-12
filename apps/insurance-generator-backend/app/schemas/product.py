from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, Field


class ProductSearchParams(BaseModel):
    query: Optional[str] = None
    product_type: Optional[str] = None
    policy_number: Optional[str] = None
    limit: int = Field(default=10, ge=1, le=100)
    offset: int = Field(default=0, ge=0)


class ProductResponse(BaseModel):
    product_id: str
    policy_number: Optional[str]
    product_name: str
    product_type: str
    coverage_amount: Optional[str]
    premium: Optional[str]
    customer_name: Optional[str]
    customer_email: Optional[str]
    customer_phone: Optional[str]
    metadata: Optional[dict[str, Any]]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
