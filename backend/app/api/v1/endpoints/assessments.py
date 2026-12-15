from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Assessment, Product, RepairabilityEvidence
from app.schemas import (
    AssessmentResponse,
    ProductCategory,
    ProductInAssessment,
    SymptomsPayload,
)
from app.services.cv_service import detect_visible_damage
from app.services.image_service import prepare_image
from app.services.impact_service import estimate_sustainability
from app.services.recommendation_service import calculate_economics
from app.services.repairability_service import SCORING_METHOD_VERSION, calculate_repairability

router = APIRouter(tags=["assessments"])
DISCLAIMER = "This is a decision-support estimate, not a certified diagnosis or repair quote. A photo cannot establish internal hardware condition."


def _resolve_product(
    db: Session,
    category: ProductCategory,
    product_id: str | None,
    brand: str | None,
    model_name: str | None,
) -> Product | None:
    if product_id:
        product = db.get(Product, product_id)
        if product is None:
            raise HTTPException(status_code=404, detail="Selected product was not found in the catalogue.")
        if product.category != category.value:
            raise HTTPException(status_code=422, detail="Selected product category does not match the assessment.")
        return product
    if brand and model_name:
        product = db.scalar(
            select(Product).where(
                Product.category == category.value,
                Product.brand.ilike(brand.strip()),
                Product.model_name.ilike(model_name.strip()),
            )
        )
        return product
    return None


@router.post("/assessments", response_model=AssessmentResponse, status_code=201)
async def create_assessment(
    image: UploadFile = File(...),
    category: ProductCategory = Form(...),
    brand: str | None = Form(default=None, max_length=120),
    model_name: str | None = Form(default=None, max_length=180),
    product_id: str | None = Form(default=None, max_length=36),
    purchase_year: int | None = Form(default=None, ge=1990, le=2100),
    symptoms_json: str = Form(default="{}", max_length=3000),
    db: Session = Depends(get_db),
) -> AssessmentResponse:
    try:
        symptoms = SymptomsPayload.model_validate_json(symptoms_json)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail="symptoms_json must match the documented symptoms object.") from exc

    product = _resolve_product(db, category, product_id, brand, model_name)
    image_path, width, height = await prepare_image(image)
    try:
        visible_damage = await run_in_threadpool(detect_visible_damage, image_path, width, height)
    finally:
        image_path.unlink(missing_ok=True)

    evidence = (
        db.scalars(select(RepairabilityEvidence).where(RepairabilityEvidence.product_id == product.id)).all()
        if product is not None
        else []
    )
    repairability = calculate_repairability(product, product.profile if product else None, list(evidence))
    economics = calculate_economics(db, product, symptoms.symptoms)
    sustainability = estimate_sustainability(product)
    assessment_id = str(uuid4())
    now = datetime.now(timezone.utc)
    result = AssessmentResponse(
        assessment_id=assessment_id,
        status="completed",
        created_at=now,
        product=ProductInAssessment(
            id=product.id if product else None,
            category=category,
            brand=product.brand if product else (brand.strip() if brand and brand.strip() else None),
            model_name=product.model_name if product else (model_name.strip() if model_name and model_name.strip() else None),
            purchase_year=purchase_year,
        ),
        visible_damage=visible_damage,
        repairability=repairability,
        economics=economics,
        sustainability=sustainability,
        disclaimer=DISCLAIMER,
    )
    row = Assessment(
        id=assessment_id,
        product_id=product.id if product else None,
        category=category.value,
        brand=result.product.brand,
        model_name=result.product.model_name,
        purchase_year=purchase_year,
        symptoms=symptoms.model_dump(mode="json"),
        result_json=result.model_dump(mode="json"),
        scoring_method_version=SCORING_METHOD_VERSION,
        cv_model_version=visible_damage.model,
        created_at=now,
    )
    try:
        db.add(row)
        db.commit()
    except Exception:
        db.rollback()
        raise
    return result


@router.get("/assessments/{assessment_id}", response_model=AssessmentResponse)
def get_assessment(assessment_id: str, db: Session = Depends(get_db)) -> AssessmentResponse:
    row = db.get(Assessment, assessment_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Assessment not found.")
    return AssessmentResponse.model_validate(row.result_json)

