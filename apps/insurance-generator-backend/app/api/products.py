from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.product import ProductSearchParams
from app.services.product_service import ProductService

router = APIRouter(prefix="/api/products", tags=["products"])


@router.get("")
async def search_products(
    query: str = Query(None),
    product_type: str = Query(None),
    policy_number: str = Query(None),
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    params = ProductSearchParams(
        query=query,
        product_type=product_type,
        policy_number=policy_number,
        limit=limit,
        offset=offset,
    )
    
    service = ProductService(db)
    products, total = service.search_products(params, apply_masking=True)
    
    return {
        "products": products,
        "total": total,
        "limit": limit,
        "offset": offset,
    }


@router.get("/{product_id}")
async def get_product(
    product_id: str,
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    service = ProductService(db)
    product = service.get_product(product_id, apply_masking=True)
    
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    return product
