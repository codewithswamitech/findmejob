from typing import Optional

from sqlalchemy.orm import Session

from app.models import ImageRequest


class ImageRequestRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, request_id: int) -> Optional[ImageRequest]:
        return self.db.query(ImageRequest).filter(ImageRequest.id == request_id).first()

    def get_by_job_id(self, job_id: str) -> Optional[ImageRequest]:
        return self.db.query(ImageRequest).filter(ImageRequest.job_id == job_id).first()

    def create(self, image_request: ImageRequest) -> ImageRequest:
        self.db.add(image_request)
        self.db.commit()
        self.db.refresh(image_request)
        return image_request

    def update(self, image_request: ImageRequest) -> ImageRequest:
        self.db.commit()
        self.db.refresh(image_request)
        return image_request
