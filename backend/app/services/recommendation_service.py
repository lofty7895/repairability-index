from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Product, RepairCost, ReplacementPrice
from app.schemas import EconomicsResult, PriceObservation

SYMPTOM_COMPONENTS = {
    "screen_cracked": "display",
    "display_cracked": "display",
    "charging_problem": "charging_port",
    "poor_battery_life": "battery",
    "battery_swelling": "battery",
    "speaker_issue": "speaker",
    "camera_issue": "camera",
}


def _price_observation(amount: Decimal, row: RepairCost | ReplacementPrice, source_name: str | None = None) -> PriceObservation:
    return PriceObservation(
        amount_inr=float(amount),
        region=row.region,
        observed_at=row.observed_at,
        source_url=row.source_url,
        source_name=source_name,
    )


def calculate_economics(db: Session, product: Product | None, symptoms: list[str]) -> EconomicsResult:
    if product is None:
        return EconomicsResult(
            estimated_repair_cost_inr=None,
            estimated_replacement_cost_inr=None,
            repair_cost_ratio=None,
            recommendation="insufficient_data",
            explanation="Select a catalogued product and provide sourced cost information to compare repair and replacement.",
            repair_cost_source=None,
            replacement_price_source=None,
        )

    components = list(dict.fromkeys(SYMPTOM_COMPONENTS[code] for code in symptoms if code in SYMPTOM_COMPONENTS))
    repair_row: RepairCost | None = None
    for component in components:
        repair_row = db.scalar(
            select(RepairCost)
            .where(RepairCost.product_id == product.id, RepairCost.component == component)
            .order_by(RepairCost.observed_at.desc())
            .limit(1)
        )
        if repair_row is not None:
            break

    replacement_row = db.scalar(
        select(ReplacementPrice)
        .where(ReplacementPrice.product_id == product.id)
        .order_by(ReplacementPrice.observed_at.desc())
        .limit(1)
    )
    repair_amount: Decimal | None = None
    repair_observation: PriceObservation | None = None
    if repair_row is not None:
        component_costs = [repair_row.parts_cost_inr, repair_row.labour_cost_inr, repair_row.diagnostic_fee_inr]
        if all(value is not None for value in component_costs):
            repair_amount = sum(component_costs, Decimal("0"))
            repair_observation = _price_observation(repair_amount, repair_row)

    replacement_amount = replacement_row.price_inr if replacement_row else None
    replacement_observation = (
        _price_observation(replacement_amount, replacement_row, replacement_row.source_name)
        if replacement_row and replacement_amount is not None
        else None
    )
    ratio = (
        float(repair_amount / replacement_amount)
        if repair_amount is not None and replacement_amount is not None and replacement_amount > 0
        else None
    )
    if ratio is None:
        reason = "Sourced repair and comparable replacement prices are not both available for this product and symptom."
        recommendation = "insufficient_data"
    else:
        reason = "The ratio is a comparison aid, not a universal rule. Confirm the issue and final price with a repair provider."
        recommendation = "compare_quotes"
    return EconomicsResult(
        estimated_repair_cost_inr=float(repair_amount) if repair_amount is not None else None,
        estimated_replacement_cost_inr=float(replacement_amount) if replacement_amount is not None else None,
        repair_cost_ratio=round(ratio, 4) if ratio is not None else None,
        recommendation=recommendation,
        explanation=reason,
        repair_cost_source=repair_observation,
        replacement_price_source=replacement_observation,
    )

