from types import SimpleNamespace

from app.services.impact_service import estimate_sustainability
from app.services.repairability_service import DIMENSIONS, calculate_repairability


def test_repairability_requires_minimum_dimension_coverage() -> None:
    values = {name: None for name in DIMENSIONS}
    values.update(disassembly_depth=4, repair_information=3, spare_parts=2)
    profile = SimpleNamespace(**values, weight_version="repairwise-prototype-equal-v1", verified_at=None, data_confidence="medium")

    result = calculate_repairability(None, profile, [])

    assert result.score_100 is None
    assert result.coverage == "3 of 6 dimensions recorded"
    assert result.framework_label == "RepairWise Prototype Repairability Score"


def test_repairability_returns_provisional_average_with_four_dimensions() -> None:
    values = {name: None for name in DIMENSIONS}
    values.update(disassembly_depth=4, repair_information=3, spare_parts=2, software_updates=3)
    profile = SimpleNamespace(**values, weight_version="repairwise-prototype-equal-v1", verified_at=None, data_confidence="medium")

    result = calculate_repairability(None, profile, [])

    assert result.score_5 == 3.0
    assert result.score_100 == 60.0
    assert result.coverage == "4 of 6 dimensions recorded"


def test_sustainability_is_unknown_without_verified_product_mass() -> None:
    result = estimate_sustainability(None)

    assert result.potential_device_mass_avoided_kg is None
    assert result.calculation_status == "insufficient_data"

