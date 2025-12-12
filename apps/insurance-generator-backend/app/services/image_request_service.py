import uuid

from sqlalchemy.orm import Session

from app.models import ImageOption, ImageRequest
from app.models.enums import ImageStatus
from app.repositories.image_request_repository import ImageRequestRepository
from app.repositories.template_repository import TemplateRepository
from app.schemas.image_request import ImageRequestCreate
from app.services.product_service import ProductService
from app.utils.masking import mask_product_data
from app.utils.template_merge import merge_template


class ImageRequestService:
    def __init__(self, db: Session):
        self.db = db
        self.image_request_repo = ImageRequestRepository(db)
        self.template_repo = TemplateRepository(db)
        self.product_service = ProductService(db)

    def create_image_request(self, request_data: ImageRequestCreate) -> ImageRequest:
        snapshot = self.product_service.create_snapshot(request_data.product_id)

        prompt_version_id = None
        prompt_used = request_data.user_prompt or ""

        if request_data.template_id:
            prompt_version = self.template_repo.get_current_version(request_data.template_id)
            if not prompt_version:
                raise ValueError(f"No published version found for template {request_data.template_id}")
            
            prompt_version_id = prompt_version.id
            prompt_used = merge_template(
                prompt_version.template_text,
                snapshot.snapshot_data,
                request_data.user_prompt or "",
            )

        masked_snapshot = mask_product_data(snapshot.snapshot_data)

        job_id = str(uuid.uuid4())

        image_request = ImageRequest(
            job_id=job_id,
            product_snapshot_id=snapshot.id,
            prompt_version_id=prompt_version_id,
            user_prompt=request_data.user_prompt,
            prompt_used=prompt_used,
            masked_output=masked_snapshot,
            status=ImageStatus.PENDING,
        )
        image_request = self.image_request_repo.create(image_request)

        image_option = ImageOption(
            image_request_id=image_request.id,
            aspect_ratio=request_data.options.aspect_ratio,
            style_preset=request_data.options.style_preset,
            width=request_data.options.width,
            height=request_data.options.height,
            seed=request_data.options.seed,
        )
        self.db.add(image_option)
        self.db.commit()

        self.db.refresh(image_request)
        return image_request

    def get_image_request(self, job_id: str) -> ImageRequest:
        image_request = self.image_request_repo.get_by_job_id(job_id)
        if not image_request:
            raise ValueError(f"Image request {job_id} not found")
        return image_request
