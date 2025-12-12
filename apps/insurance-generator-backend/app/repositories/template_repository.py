from typing import Optional

from sqlalchemy.orm import Session, joinedload

from app.models import PromptTemplate, PromptVersion
from app.models.enums import PromptStatus


class TemplateRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_template_by_id(self, template_id: int) -> Optional[PromptTemplate]:
        return (
            self.db.query(PromptTemplate)
            .options(joinedload(PromptTemplate.versions))
            .filter(PromptTemplate.id == template_id)
            .first()
        )

    def get_template_by_name(self, name: str) -> Optional[PromptTemplate]:
        return self.db.query(PromptTemplate).filter(PromptTemplate.name == name).first()

    def list_templates(self, category: Optional[str] = None) -> list[PromptTemplate]:
        query = self.db.query(PromptTemplate).options(joinedload(PromptTemplate.versions))
        if category:
            query = query.filter(PromptTemplate.category == category)
        return query.all()

    def create_template(self, template: PromptTemplate) -> PromptTemplate:
        self.db.add(template)
        self.db.commit()
        self.db.refresh(template)
        return template

    def update_template(self, template: PromptTemplate) -> PromptTemplate:
        self.db.commit()
        self.db.refresh(template)
        return template

    def create_version(self, version: PromptVersion) -> PromptVersion:
        self.db.add(version)
        self.db.commit()
        self.db.refresh(version)
        return version

    def get_current_version(self, template_id: int) -> Optional[PromptVersion]:
        return (
            self.db.query(PromptVersion)
            .filter(
                PromptVersion.template_id == template_id,
                PromptVersion.is_current == True,
                PromptVersion.status == PromptStatus.PUBLISHED,
            )
            .first()
        )

    def get_version_by_id(self, version_id: int) -> Optional[PromptVersion]:
        return self.db.query(PromptVersion).filter(PromptVersion.id == version_id).first()

    def set_current_version(self, template_id: int, version_id: int) -> None:
        self.db.query(PromptVersion).filter(
            PromptVersion.template_id == template_id
        ).update({"is_current": False})
        
        self.db.query(PromptVersion).filter(
            PromptVersion.id == version_id
        ).update({"is_current": True})
        
        self.db.commit()
