import hashlib
import json
from typing import Optional

import httpx
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.redis import cache_delete_pattern, cache_get, cache_set
from app.models import Product, ProductSnapshot
from app.repositories.product_repository import ProductRepository
from app.repositories.product_snapshot_repository import ProductSnapshotRepository
from app.schemas.product import ProductSearchParams
from app.utils.masking import mask_product_data


class ProductService:
    def __init__(self, db: Session):
        self.db = db
        self.product_repo = ProductRepository(db)
        self.snapshot_repo = ProductSnapshotRepository(db)

    def _get_cache_key(self, product_id: str) -> str:
        return f"product:{product_id}"

    def get_product(self, product_id: str, apply_masking: bool = True) -> Optional[dict]:
        cache_key = self._get_cache_key(product_id)
        cached = cache_get(cache_key)
        if cached:
            return mask_product_data(cached) if apply_masking else cached

        product = self.product_repo.get_by_id(product_id)
        if not product:
            return None

        product_dict = {
            "product_id": product.product_id,
            "policy_number": product.policy_number,
            "product_name": product.product_name,
            "product_type": product.product_type,
            "coverage_amount": product.coverage_amount,
            "premium": product.premium,
            "customer_name": product.customer_name,
            "customer_email": product.customer_email,
            "customer_phone": product.customer_phone,
            "metadata": product.product_metadata,
            "created_at": product.created_at.isoformat(),
            "updated_at": product.updated_at.isoformat(),
        }

        cache_set(cache_key, product_dict)
        return mask_product_data(product_dict) if apply_masking else product_dict

    def search_products(
        self, params: ProductSearchParams, apply_masking: bool = True
    ) -> tuple[list[dict], int]:
        products, total = self.product_repo.search(params)
        
        result = []
        for product in products:
            product_dict = {
                "product_id": product.product_id,
                "policy_number": product.policy_number,
                "product_name": product.product_name,
                "product_type": product.product_type,
                "coverage_amount": product.coverage_amount,
                "premium": product.premium,
                "customer_name": product.customer_name,
                "customer_email": product.customer_email,
                "customer_phone": product.customer_phone,
                "metadata": product.product_metadata,
                "created_at": product.created_at.isoformat(),
                "updated_at": product.updated_at.isoformat(),
            }
            if apply_masking:
                product_dict = mask_product_data(product_dict)
            result.append(product_dict)
        
        return result, total

    async def ingest_from_upstream(self, product_id: str) -> Product:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{settings.upstream_api_url}/products/{product_id}",
                headers={"Authorization": f"Bearer {settings.upstream_api_key}"},
                timeout=30.0,
            )
            response.raise_for_status()
            data = response.json()

        product = self.product_repo.get_by_id(product_id)
        if product:
            for key, value in data.items():
                if hasattr(product, key):
                    setattr(product, key, value)
            product = self.product_repo.update(product)
        else:
            product = Product(
                product_id=data.get("product_id", product_id),
                policy_number=data.get("policy_number"),
                product_name=data.get("product_name", ""),
                product_type=data.get("product_type", ""),
                coverage_amount=data.get("coverage_amount"),
                premium=data.get("premium"),
                customer_name=data.get("customer_name"),
                customer_email=data.get("customer_email"),
                customer_phone=data.get("customer_phone"),
                product_metadata=data.get("metadata"),
            )
            product = self.product_repo.create(product)

        cache_delete_pattern(f"product:{product_id}")
        return product

    def create_snapshot(self, product_id: str) -> ProductSnapshot:
        product = self.product_repo.get_by_id(product_id)
        if not product:
            raise ValueError(f"Product {product_id} not found")

        snapshot_data = {
            "product_id": product.product_id,
            "policy_number": product.policy_number,
            "product_name": product.product_name,
            "product_type": product.product_type,
            "coverage_amount": product.coverage_amount,
            "premium": product.premium,
            "customer_name": product.customer_name,
            "customer_email": product.customer_email,
            "customer_phone": product.customer_phone,
            "metadata": product.product_metadata,
        }

        snapshot_json = json.dumps(snapshot_data, sort_keys=True)
        snapshot_hash = hashlib.sha256(snapshot_json.encode()).hexdigest()

        existing = self.snapshot_repo.get_by_hash(product_id, snapshot_hash)
        if existing:
            return existing

        snapshot = ProductSnapshot(
            product_id=product_id,
            snapshot_data=snapshot_data,
            snapshot_hash=snapshot_hash,
        )
        return self.snapshot_repo.create(snapshot)
