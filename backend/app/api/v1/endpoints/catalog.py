from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Product, RepairabilityEvidence
from app.schemas import (
    CategoryResponse,
    ProductCategory,
    ProductDetails,
    ProductSummary,
    RepairabilityProfileResponse,
)
from app.services.repairability_service import calculate_repairability

router = APIRouter(tags=["catalog"])


@router.get("/catalog/categories", response_model=CategoryResponse)
def categories() -> CategoryResponse:
    return CategoryResponse(categories=[ProductCategory.smartphone, ProductCategory.tablet])


@router.get("/catalog/products", response_model=list[ProductSummary])
def search_products(
    category: ProductCategory | None = None,
    query: str = Query(default="", max_length=120),
    limit: int = Query(default=20, ge=1, le=50),
    db: Session = Depends(get_db),
) -> list[ProductSummary]:
    statement = select(Product)
    if category:
        statement = statement.where(Product.category == category.value)
    if query.strip():
        pattern = f"%{query.strip()}%"
        statement = statement.where(or_(Product.brand.ilike(pattern), Product.model_name.ilike(pattern)))
    statement = statement.order_by(Product.brand, Product.model_name).limit(limit)
    return [ProductSummary.model_validate(row) for row in db.scalars(statement).all()]


@router.get("/products/{product_id}", response_model=ProductDetails)
def get_product(product_id: str, db: Session = Depends(get_db)) -> ProductDetails:
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found.")
    return ProductDetails(
        id=product.id,
        category=product.category,
        brand=product.brand,
        model_name=product.model_name,
        release_year=product.release_year,
        mass_kg=float(product.mass_kg) if product.mass_kg is not None else None,
        source_url=product.source_url,
    )


@router.get("/products/{product_id}/repairability", response_model=RepairabilityProfileResponse)
def get_repairability(product_id: str, db: Session = Depends(get_db)) -> RepairabilityProfileResponse:
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found.")
    evidence = db.scalars(
        select(RepairabilityEvidence).where(RepairabilityEvidence.product_id == product_id)
    ).all()
    result = calculate_repairability(product, product.profile, list(evidence))
    return RepairabilityProfileResponse(product_id=product_id, **result.model_dump())

