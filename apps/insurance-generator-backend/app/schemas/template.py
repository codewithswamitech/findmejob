from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field

from app.models.enums import PromptStatus


class PromptTemplateCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    category: Optional[str] = None
    template_text: str = Field(..., min_length=1)


class PromptTemplateUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    category: Optional[str] = None
    template_text: Optional[str] = Field(None, min_length=1)


class PromptVersionResponse(BaseModel):
    id: int
    template_id: int
    version_number: int
    template_text: str
    placeholders: list[str]
    status: PromptStatus
    is_current: bool
    created_at: datetime
    published_at: Optional[datetime]

    class Config:
        from_attributes = True
        use_enum_values = True


class PromptTemplateResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    category: Optional[str]
    created_at: datetime
    updated_at: datetime
    current_version: Optional[PromptVersionResponse] = None

    class Config:
        from_attributes = True
