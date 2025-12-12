from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.template import (
    PromptTemplateCreate,
    PromptTemplateResponse,
    PromptTemplateUpdate,
    PromptVersionResponse,
)
from app.services.template_service import TemplateService

router = APIRouter(prefix="/api/templates", tags=["templates"])


@router.get("")
async def list_templates(
    category: str = Query(None),
    db: Session = Depends(get_db),
) -> list[PromptTemplateResponse]:
    service = TemplateService(db)
    templates = service.list_templates(category)
    
    result = []
    for template in templates:
        current_version = None
        for version in template.versions:
            if version.is_current:
                current_version = PromptVersionResponse.model_validate(version)
                break
        
        template_response = PromptTemplateResponse(
            id=template.id,
            name=template.name,
            description=template.description,
            category=template.category,
            created_at=template.created_at,
            updated_at=template.updated_at,
            current_version=current_version,
        )
        result.append(template_response)
    
    return result


@router.get("/{template_id}")
async def get_template(
    template_id: int,
    db: Session = Depends(get_db),
) -> PromptTemplateResponse:
    service = TemplateService(db)
    template = service.get_template(template_id)
    
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    
    current_version = None
    for version in template.versions:
        if version.is_current:
            current_version = PromptVersionResponse.model_validate(version)
            break
    
    return PromptTemplateResponse(
        id=template.id,
        name=template.name,
        description=template.description,
        category=template.category,
        created_at=template.created_at,
        updated_at=template.updated_at,
        current_version=current_version,
    )


@router.post("")
async def create_template(
    template_data: PromptTemplateCreate,
    db: Session = Depends(get_db),
) -> PromptTemplateResponse:
    service = TemplateService(db)
    
    try:
        template = service.create_template(template_data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    return PromptTemplateResponse(
        id=template.id,
        name=template.name,
        description=template.description,
        category=template.category,
        created_at=template.created_at,
        updated_at=template.updated_at,
        current_version=None,
    )


@router.put("/{template_id}")
async def update_template(
    template_id: int,
    template_data: PromptTemplateUpdate,
    db: Session = Depends(get_db),
) -> PromptTemplateResponse:
    service = TemplateService(db)
    
    try:
        template = service.update_template(template_id, template_data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    current_version = None
    for version in template.versions:
        if version.is_current:
            current_version = PromptVersionResponse.model_validate(version)
            break
    
    return PromptTemplateResponse(
        id=template.id,
        name=template.name,
        description=template.description,
        category=template.category,
        created_at=template.created_at,
        updated_at=template.updated_at,
        current_version=current_version,
    )


@router.post("/{template_id}/publish")
async def publish_template(
    template_id: int,
    version_id: int = Query(..., description="Version ID to publish"),
    db: Session = Depends(get_db),
) -> PromptVersionResponse:
    service = TemplateService(db)
    
    try:
        version = service.publish_version(template_id, version_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    return PromptVersionResponse.model_validate(version)
