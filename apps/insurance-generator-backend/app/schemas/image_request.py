from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, Field

from app.models.enums import AspectRatio, ImageStatus, StylePreset


class ImageOptionCreate(BaseModel):
    aspect_ratio: AspectRatio
    style_preset: StylePreset
    width: Optional[int] = None
    height: Optional[int] = None
    seed: Optional[str] = None


class ImageRequestCreate(BaseModel):
    product_id: str = Field(..., min_length=1)
    template_id: Optional[int] = None
    user_prompt: Optional[str] = None
    options: ImageOptionCreate


class ImageRequestResponse(BaseModel):
    id: int
    job_id: str
    product_snapshot_id: int
    prompt_version_id: Optional[int]
    user_prompt: Optional[str]
    prompt_used: str
    masked_output: Optional[dict[str, Any]]
    status: ImageStatus
    created_at: datetime
    completed_at: Optional[datetime]

    class Config:
        from_attributes = True
        use_enum_values = True
