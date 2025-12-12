from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.image_request import ImageRequestCreate, ImageRequestResponse
from app.services.image_request_service import ImageRequestService

router = APIRouter(prefix="/api/image-requests", tags=["image-requests"])


@router.post("")
async def create_image_request(
    request_data: ImageRequestCreate,
    db: Session = Depends(get_db),
) -> ImageRequestResponse:
    service = ImageRequestService(db)
    
    try:
        image_request = service.create_image_request(request_data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    return ImageRequestResponse.model_validate(image_request)


@router.get("/{job_id}")
async def get_image_request(
    job_id: str,
    db: Session = Depends(get_db),
) -> ImageRequestResponse:
    service = ImageRequestService(db)
    
    try:
        image_request = service.get_image_request(job_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    
    return ImageRequestResponse.model_validate(image_request)
