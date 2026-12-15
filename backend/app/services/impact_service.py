from app.models import Product
from app.schemas import SustainabilityResult


def estimate_sustainability(product: Product | None) -> SustainabilityResult:
    if product is None or product.mass_kg is None:
        return SustainabilityResult(
            potential_device_mass_avoided_kg=None,
            potential_replacement_avoided=None,
            calculation_status="insufficient_data",
            assumption="Verified product mass is unavailable. No environmental saving is claimed.",
        )
    return SustainabilityResult(
        potential_device_mass_avoided_kg=float(product.mass_kg),
        potential_replacement_avoided=True,
        calculation_status="scenario_estimate",
        assumption="Scenario only: applies if repair succeeds and the user avoids buying a replacement. This is not a measured waste or carbon saving.",
    )

