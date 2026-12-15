from datetime import date, datetime
from enum import StrEnum
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints
from typing_extensions import Annotated


class ProductCategory(StrEnum):
    smartphone = "smartphone"
    tablet = "tablet"


class Confidence(StrEnum):
    high = "high"
    medium = "medium"
    low = "low"
    unknown = "unknown"


class ProductSummary(BaseModel):
    id: str
    category: ProductCategory
    brand: str
    model_name: str

    model_config = ConfigDict(from_attributes=True)


class ProductDetails(ProductSummary):
    release_year: int | None
    mass_kg: float | None
    source_url: str | None


class EvidenceItem(BaseModel):
    dimension: str
    claim: str
    source_url: str
    source_date: date | None
    checked_at: date | None
    confidence: Confidence
    evidence_type: str


class RepairabilityResult(BaseModel):
    score_100: float | None
    score_5: float | None
    dimensions: dict[str, int | None]
    coverage: str
    framework_label: str
    weight_version: str | None
    data_confidence: Confidence
    last_verified: date | None
    evidence: list[EvidenceItem]


class DetectionBox(BaseModel):
    x: float = Field(ge=0, le=1)
    y: float = Field(ge=0, le=1)
    width: float = Field(ge=0, le=1)
    height: float = Field(ge=0, le=1)


class DamageDetection(BaseModel):
    class_name: str
    confidence: float = Field(ge=0, le=1)
    box: DetectionBox


class VisibleDamage(BaseModel):
    model: str | None
    status: Literal["possible_visible_damage", "no_visible_damage", "low_confidence", "not_configured", "inference_error"]
    detections: list[DamageDetection]
    interpretation: str


class PriceObservation(BaseModel):
    amount_inr: float
    region: str | None
    observed_at: date
    source_url: str
    source_name: str | None = None


class EconomicsResult(BaseModel):
    estimated_repair_cost_inr: float | None
    estimated_replacement_cost_inr: float | None
    repair_cost_ratio: float | None
    recommendation: Literal[
        "repair_may_be_economical",
        "compare_quotes",
        "further_diagnosis_required",
        "replacement_may_be_economical",
        "insufficient_data",
    ]
    explanation: str
    repair_cost_source: PriceObservation | None
    replacement_price_source: PriceObservation | None


class SustainabilityResult(BaseModel):
    potential_device_mass_avoided_kg: float | None
    potential_replacement_avoided: bool | None
    calculation_status: Literal["scenario_estimate", "insufficient_data"]
    assumption: str


class ProductInAssessment(BaseModel):
    id: str | None
    category: ProductCategory
    brand: str | None
    model_name: str | None
    purchase_year: int | None


class AssessmentResponse(BaseModel):
    assessment_id: str
    status: Literal["completed"]
    created_at: datetime
    product: ProductInAssessment
    visible_damage: VisibleDamage
    repairability: RepairabilityResult
    economics: EconomicsResult
    sustainability: SustainabilityResult
    disclaimer: str


class AssessmentSummary(BaseModel):
    assessment_id: str
    status: Literal["completed"]
    created_at: datetime
    product: ProductInAssessment


class HealthResponse(BaseModel):
    status: Literal["ok"]
    name: str
    version: str


SymptomCode = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=60, pattern=r"^[a-z0-9_]+$")]


class SymptomsPayload(BaseModel):
    symptoms: list[SymptomCode] = Field(default_factory=list, max_length=12)
    description: Annotated[str, StringConstraints(strip_whitespace=True, max_length=1000)] | None = None


class CategoryResponse(BaseModel):
    categories: list[ProductCategory]


class RepairabilityProfileResponse(RepairabilityResult):
    product_id: str

