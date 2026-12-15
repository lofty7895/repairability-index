from datetime import date, datetime, timezone
from decimal import Decimal

from sqlalchemy import CheckConstraint, Date, DateTime, ForeignKey, Integer, JSON, Numeric, SmallInteger, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Product(Base):
    __tablename__ = "products"
    __table_args__ = (
        UniqueConstraint("category", "brand", "model_name", name="uq_product_identity"),
        CheckConstraint("category IN ('smartphone', 'tablet')", name="ck_products_category"),
        CheckConstraint("mass_kg IS NULL OR mass_kg > 0", name="ck_products_mass_positive"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    category: Mapped[str] = mapped_column(String(20), index=True)
    brand: Mapped[str] = mapped_column(String(120), index=True)
    model_name: Mapped[str] = mapped_column(String(180), index=True)
    release_year: Mapped[int | None] = mapped_column(Integer, nullable=True)
    mass_kg: Mapped[Decimal | None] = mapped_column(Numeric(8, 4), nullable=True)
    source_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    profile: Mapped["RepairabilityProfile | None"] = relationship(back_populates="product", uselist=False)


class RepairabilityProfile(Base):
    __tablename__ = "repairability_profiles"
    __table_args__ = tuple(
        CheckConstraint(f"{dimension} IS NULL OR {dimension} BETWEEN 0 AND 5", name=f"ck_profiles_{dimension}_range")
        for dimension in ("disassembly_depth", "repair_information", "spare_parts", "software_updates", "tools", "fasteners")
    )

    product_id: Mapped[str] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"), primary_key=True)
    disassembly_depth: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    repair_information: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    spare_parts: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    software_updates: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    tools: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    fasteners: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    weight_version: Mapped[str] = mapped_column(String(80), default="repairwise-prototype-equal-v1")
    verified_at: Mapped[date | None] = mapped_column(Date, nullable=True)
    data_confidence: Mapped[str | None] = mapped_column(String(20), nullable=True)
    product: Mapped[Product] = relationship(back_populates="profile")
    evidence: Mapped[list["RepairabilityEvidence"]] = relationship(back_populates="profile", cascade="all, delete-orphan")


class RepairabilityEvidence(Base):
    __tablename__ = "repairability_evidence"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    product_id: Mapped[str] = mapped_column(ForeignKey("repairability_profiles.product_id", ondelete="CASCADE"), index=True)
    dimension: Mapped[str] = mapped_column(String(40))
    claim: Mapped[str] = mapped_column(Text)
    source_url: Mapped[str] = mapped_column(Text)
    source_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    checked_at: Mapped[date | None] = mapped_column(Date, nullable=True)
    confidence: Mapped[str] = mapped_column(String(20))
    evidence_type: Mapped[str] = mapped_column(String(40))
    profile: Mapped[RepairabilityProfile] = relationship(back_populates="evidence")


class RepairCost(Base):
    __tablename__ = "repair_costs"
    __table_args__ = (
        CheckConstraint("parts_cost_inr IS NULL OR parts_cost_inr >= 0", name="ck_repair_cost_parts_nonnegative"),
        CheckConstraint("labour_cost_inr IS NULL OR labour_cost_inr >= 0", name="ck_repair_cost_labour_nonnegative"),
        CheckConstraint("diagnostic_fee_inr IS NULL OR diagnostic_fee_inr >= 0", name="ck_repair_cost_diagnostic_nonnegative"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    product_id: Mapped[str] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"), index=True)
    component: Mapped[str] = mapped_column(String(80), index=True)
    parts_cost_inr: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)
    labour_cost_inr: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)
    diagnostic_fee_inr: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)
    region: Mapped[str | None] = mapped_column(String(120), nullable=True)
    observed_at: Mapped[date] = mapped_column(Date)
    source_url: Mapped[str] = mapped_column(Text)


class ReplacementPrice(Base):
    __tablename__ = "replacement_prices"
    __table_args__ = (CheckConstraint("price_inr > 0", name="ck_replacement_price_positive"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    product_id: Mapped[str] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"), index=True)
    price_inr: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    source_name: Mapped[str] = mapped_column(String(160))
    region: Mapped[str | None] = mapped_column(String(120), nullable=True)
    observed_at: Mapped[date] = mapped_column(Date)
    source_url: Mapped[str] = mapped_column(Text)


class Component(Base):
    __tablename__ = "components"
    __table_args__ = (
        UniqueConstraint("product_id", "component_name", name="uq_component_product_name"),
        CheckConstraint("parts_price_inr IS NULL OR parts_price_inr >= 0", name="ck_component_price_nonnegative"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    product_id: Mapped[str] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"), index=True)
    component_name: Mapped[str] = mapped_column(String(80))
    priority_part: Mapped[bool] = mapped_column(default=False)
    parts_status: Mapped[str | None] = mapped_column(String(40), nullable=True)
    parts_price_inr: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)
    source_url: Mapped[str | None] = mapped_column(Text, nullable=True)


class FaultCatalogue(Base):
    __tablename__ = "fault_catalogue"

    symptom_code: Mapped[str] = mapped_column(String(60), primary_key=True)
    component: Mapped[str] = mapped_column(String(80))
    suggested_checks: Mapped[str | None] = mapped_column(Text, nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)


class Assessment(Base):
    __tablename__ = "assessments"
    __table_args__ = (
        CheckConstraint("category IN ('smartphone', 'tablet')", name="ck_assessments_category"),
        CheckConstraint("purchase_year IS NULL OR purchase_year BETWEEN 1990 AND 2100", name="ck_assessment_purchase_year_range"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    product_id: Mapped[str | None] = mapped_column(ForeignKey("products.id", ondelete="SET NULL"), nullable=True, index=True)
    category: Mapped[str] = mapped_column(String(20))
    brand: Mapped[str | None] = mapped_column(String(120), nullable=True)
    model_name: Mapped[str | None] = mapped_column(String(180), nullable=True)
    purchase_year: Mapped[int | None] = mapped_column(Integer, nullable=True)
    symptoms: Mapped[dict] = mapped_column(JSON)
    result_json: Mapped[dict] = mapped_column(JSON)
    scoring_method_version: Mapped[str] = mapped_column(String(80))
    cv_model_version: Mapped[str | None] = mapped_column(String(180), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, index=True)

