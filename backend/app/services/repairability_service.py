from app.core.config import get_settings
from app.models import Product, RepairabilityEvidence, RepairabilityProfile
from app.schemas import EvidenceItem, RepairabilityResult

DIMENSIONS = (
    "disassembly_depth",
    "repair_information",
    "spare_parts",
    "software_updates",
    "tools",
    "fasteners",
)
SCORING_METHOD_VERSION = "repairwise-prototype-equal-v1"


def calculate_repairability(
    product: Product | None,
    profile: RepairabilityProfile | None,
    evidence_rows: list[RepairabilityEvidence],
) -> RepairabilityResult:
    dimensions = {name: getattr(profile, name, None) if profile else None for name in DIMENSIONS}
    known = [score for score in dimensions.values() if score is not None]
    count = len(known)
    required = get_settings().min_dimensions_for_provisional_score
    score_5 = (sum(known) / count) if count >= required else None
    score_100 = round(score_5 * 20, 1) if score_5 is not None else None
    all_verified = count == len(DIMENSIONS)
    label = "RepairWise Prototype Repairability Score"
    if not count:
        confidence = "unknown"
    elif all_verified and profile and profile.data_confidence:
        confidence = profile.data_confidence
    else:
        confidence = "low"
    evidence = [
        EvidenceItem(
            dimension=row.dimension,
            claim=row.claim,
            source_url=row.source_url,
            source_date=row.source_date,
            checked_at=row.checked_at,
            confidence=row.confidence,
            evidence_type=row.evidence_type,
        )
        for row in evidence_rows
    ]
    return RepairabilityResult(
        score_100=score_100,
        score_5=round(score_5, 2) if score_5 is not None else None,
        dimensions=dimensions,
        coverage=f"{count} of {len(DIMENSIONS)} dimensions recorded",
        framework_label=label,
        weight_version=profile.weight_version if profile else None,
        data_confidence=confidence,
        last_verified=profile.verified_at if profile else None,
        evidence=evidence,
    )

