from pydantic import BaseModel, Field
from typing import Any

class AssessmentCreated(BaseModel):
    assessment_id: str
    status: str
    message: str

class RepairabilityRequest(BaseModel):
    product_name: str = Field(min_length=1, max_length=160)
    brand: str | None = None
    model: str | None = None
    category: str | None = None
    symptoms: str | None = None
    damage_analysis: dict[str, Any] | None = None
