from typing import Optional

from sqlalchemy.orm import Session

from app.models import ProductSnapshot


class ProductSnapshotRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, snapshot_id: int) -> Optional[ProductSnapshot]:
        return self.db.query(ProductSnapshot).filter(ProductSnapshot.id == snapshot_id).first()

    def get_by_hash(self, product_id: str, snapshot_hash: str) -> Optional[ProductSnapshot]:
        return (
            self.db.query(ProductSnapshot)
            .filter(
                ProductSnapshot.product_id == product_id,
                ProductSnapshot.snapshot_hash == snapshot_hash,
            )
            .first()
        )

    def create(self, snapshot: ProductSnapshot) -> ProductSnapshot:
        self.db.add(snapshot)
        self.db.commit()
        self.db.refresh(snapshot)
        return snapshot
