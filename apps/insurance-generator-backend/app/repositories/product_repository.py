from typing import Optional

from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models import Product
from app.schemas.product import ProductSearchParams


class ProductRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, product_id: str) -> Optional[Product]:
        return self.db.query(Product).filter(Product.product_id == product_id).first()

    def get_by_policy_number(self, policy_number: str) -> Optional[Product]:
        return self.db.query(Product).filter(Product.policy_number == policy_number).first()

    def search(self, params: ProductSearchParams) -> tuple[list[Product], int]:
        query = self.db.query(Product)

        if params.query:
            query = query.filter(
                or_(
                    Product.product_name.ilike(f"%{params.query}%"),
                    Product.policy_number.ilike(f"%{params.query}%"),
                )
            )

        if params.product_type:
            query = query.filter(Product.product_type == params.product_type)

        if params.policy_number:
            query = query.filter(Product.policy_number == params.policy_number)

        total = query.count()
        products = query.offset(params.offset).limit(params.limit).all()

        return products, total

    def create(self, product: Product) -> Product:
        self.db.add(product)
        self.db.commit()
        self.db.refresh(product)
        return product

    def update(self, product: Product) -> Product:
        self.db.commit()
        self.db.refresh(product)
        return product
