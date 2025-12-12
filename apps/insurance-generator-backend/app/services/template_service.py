from datetime import datetime
from typing import Optional

from sqlalchemy.orm import Session

from app.models import PromptTemplate, PromptVersion
from app.models.enums import PromptStatus
from app.repositories.template_repository import TemplateRepository
from app.schemas.template import PromptTemplateCreate, PromptTemplateUpdate
from app.utils.template_merge import extract_placeholders


class TemplateService:
    ALLOWED_PLACEHOLDERS = [
        "product_id",
        "policy_number",
        "product_name",
        "product_type",
        "coverage_amount",
        "premium",
        "customer_name",
        "customer_email",
        "customer_phone",
        "user_prompt",
    ]

    def __init__(self, db: Session):
        self.db = db
        self.template_repo = TemplateRepository(db)

    def list_templates(self, category: Optional[str] = None) -> list[PromptTemplate]:
        return self.template_repo.list_templates(category)

    def get_template(self, template_id: int) -> Optional[PromptTemplate]:
        return self.template_repo.get_template_by_id(template_id)

    def create_template(self, template_data: PromptTemplateCreate) -> PromptTemplate:
        existing = self.template_repo.get_template_by_name(template_data.name)
        if existing:
            raise ValueError(f"Template with name '{template_data.name}' already exists")

        placeholders = extract_placeholders(template_data.template_text)
        invalid = [p for p in placeholders if p not in self.ALLOWED_PLACEHOLDERS]
        if invalid:
            raise ValueError(f"Invalid placeholders: {', '.join(invalid)}")

        template = PromptTemplate(
            name=template_data.name,
            description=template_data.description,
            category=template_data.category,
        )
        template = self.template_repo.create_template(template)

        version = PromptVersion(
            template_id=template.id,
            version_number=1,
            template_text=template_data.template_text,
            placeholders=placeholders,
            status=PromptStatus.DRAFT,
            is_current=False,
        )
        self.template_repo.create_version(version)

        self.db.refresh(template)
        return template

    def update_template(
        self, template_id: int, template_data: PromptTemplateUpdate
    ) -> PromptTemplate:
        template = self.template_repo.get_template_by_id(template_id)
        if not template:
            raise ValueError(f"Template {template_id} not found")

        if template_data.name:
            existing = self.template_repo.get_template_by_name(template_data.name)
            if existing and existing.id != template_id:
                raise ValueError(f"Template with name '{template_data.name}' already exists")
            template.name = template_data.name

        if template_data.description is not None:
            template.description = template_data.description

        if template_data.category is not None:
            template.category = template_data.category

        if template_data.template_text:
            placeholders = extract_placeholders(template_data.template_text)
            invalid = [p for p in placeholders if p not in self.ALLOWED_PLACEHOLDERS]
            if invalid:
                raise ValueError(f"Invalid placeholders: {', '.join(invalid)}")

            current_version = self.template_repo.get_current_version(template_id)
            next_version = (
                current_version.version_number + 1 if current_version else 1
            )

            version = PromptVersion(
                template_id=template_id,
                version_number=next_version,
                template_text=template_data.template_text,
                placeholders=placeholders,
                status=PromptStatus.DRAFT,
                is_current=False,
            )
            self.template_repo.create_version(version)

        return self.template_repo.update_template(template)

    def publish_version(self, template_id: int, version_id: int) -> PromptVersion:
        version = self.template_repo.get_version_by_id(version_id)
        if not version or version.template_id != template_id:
            raise ValueError(f"Version {version_id} not found for template {template_id}")

        if version.status == PromptStatus.PUBLISHED:
            raise ValueError("Version is already published")

        version.status = PromptStatus.PUBLISHED
        version.published_at = datetime.utcnow()
        self.template_repo.set_current_version(template_id, version_id)

        self.db.commit()
        self.db.refresh(version)
        return version
