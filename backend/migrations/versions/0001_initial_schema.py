"""Initial RepairWise API schema.

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-12
"""
from alembic import op
import sqlalchemy as sa

revision = "0001_initial_schema"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "products",
        sa.Column("id", sa.String(length=36), primary_key=True),
        sa.Column("category", sa.String(length=20), nullable=False),
        sa.Column("brand", sa.String(length=120), nullable=False),
        sa.Column("model_name", sa.String(length=180), nullable=False),
        sa.Column("release_year", sa.Integer(), nullable=True),
        sa.Column("mass_kg", sa.Numeric(8, 4), nullable=True),
        sa.Column("source_url", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("category", "brand", "model_name", name="uq_product_identity"),
        sa.CheckConstraint("category IN ('smartphone', 'tablet')", name="ck_products_category"),
        sa.CheckConstraint("mass_kg IS NULL OR mass_kg > 0", name="ck_products_mass_positive"),
    )
    op.create_index("ix_products_category", "products", ["category"])
    op.create_index("ix_products_brand", "products", ["brand"])
    op.create_index("ix_products_model_name", "products", ["model_name"])

    op.create_table(
        "repairability_profiles",
        sa.Column("product_id", sa.String(length=36), sa.ForeignKey("products.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("disassembly_depth", sa.SmallInteger(), nullable=True),
        sa.Column("repair_information", sa.SmallInteger(), nullable=True),
        sa.Column("spare_parts", sa.SmallInteger(), nullable=True),
        sa.Column("software_updates", sa.SmallInteger(), nullable=True),
        sa.Column("tools", sa.SmallInteger(), nullable=True),
        sa.Column("fasteners", sa.SmallInteger(), nullable=True),
        sa.Column("weight_version", sa.String(length=80), nullable=False),
        sa.Column("verified_at", sa.Date(), nullable=True),
        sa.Column("data_confidence", sa.String(length=20), nullable=True),
        *[
            sa.CheckConstraint(f"{column} BETWEEN 0 AND 5", name=f"ck_profiles_{column}_range")
            for column in ("disassembly_depth", "repair_information", "spare_parts", "software_updates", "tools", "fasteners")
        ],
    )
    op.create_table(
        "repairability_evidence",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("product_id", sa.String(length=36), sa.ForeignKey("repairability_profiles.product_id", ondelete="CASCADE"), nullable=False),
        sa.Column("dimension", sa.String(length=40), nullable=False),
        sa.Column("claim", sa.Text(), nullable=False),
        sa.Column("source_url", sa.Text(), nullable=False),
        sa.Column("source_date", sa.Date(), nullable=True),
        sa.Column("checked_at", sa.Date(), nullable=True),
        sa.Column("confidence", sa.String(length=20), nullable=False),
        sa.Column("evidence_type", sa.String(length=40), nullable=False),
    )
    op.create_index("ix_repairability_evidence_product_id", "repairability_evidence", ["product_id"])

    op.create_table(
        "repair_costs",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("product_id", sa.String(length=36), sa.ForeignKey("products.id", ondelete="CASCADE"), nullable=False),
        sa.Column("component", sa.String(length=80), nullable=False),
        sa.Column("parts_cost_inr", sa.Numeric(10, 2), nullable=True),
        sa.Column("labour_cost_inr", sa.Numeric(10, 2), nullable=True),
        sa.Column("diagnostic_fee_inr", sa.Numeric(10, 2), nullable=True),
        sa.Column("region", sa.String(length=120), nullable=True),
        sa.Column("observed_at", sa.Date(), nullable=False),
        sa.Column("source_url", sa.Text(), nullable=False),
        sa.CheckConstraint("parts_cost_inr IS NULL OR parts_cost_inr >= 0", name="ck_repair_cost_parts_nonnegative"),
        sa.CheckConstraint("labour_cost_inr IS NULL OR labour_cost_inr >= 0", name="ck_repair_cost_labour_nonnegative"),
        sa.CheckConstraint("diagnostic_fee_inr IS NULL OR diagnostic_fee_inr >= 0", name="ck_repair_cost_diagnostic_nonnegative"),
    )
    op.create_index("ix_repair_costs_product_id", "repair_costs", ["product_id"])
    op.create_index("ix_repair_costs_component", "repair_costs", ["component"])

    op.create_table(
        "replacement_prices",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("product_id", sa.String(length=36), sa.ForeignKey("products.id", ondelete="CASCADE"), nullable=False),
        sa.Column("price_inr", sa.Numeric(10, 2), nullable=False),
        sa.Column("source_name", sa.String(length=160), nullable=False),
        sa.Column("region", sa.String(length=120), nullable=True),
        sa.Column("observed_at", sa.Date(), nullable=False),
        sa.Column("source_url", sa.Text(), nullable=False),
        sa.CheckConstraint("price_inr > 0", name="ck_replacement_price_positive"),
    )
    op.create_index("ix_replacement_prices_product_id", "replacement_prices", ["product_id"])

    op.create_table(
        "components",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("product_id", sa.String(length=36), sa.ForeignKey("products.id", ondelete="CASCADE"), nullable=False),
        sa.Column("component_name", sa.String(length=80), nullable=False),
        sa.Column("priority_part", sa.Boolean(), nullable=False),
        sa.Column("parts_status", sa.String(length=40), nullable=True),
        sa.Column("parts_price_inr", sa.Numeric(10, 2), nullable=True),
        sa.Column("source_url", sa.Text(), nullable=True),
        sa.UniqueConstraint("product_id", "component_name", name="uq_component_product_name"),
        sa.CheckConstraint("parts_price_inr IS NULL OR parts_price_inr >= 0", name="ck_component_price_nonnegative"),
    )
    op.create_index("ix_components_product_id", "components", ["product_id"])

    op.create_table(
        "fault_catalogue",
        sa.Column("symptom_code", sa.String(length=60), primary_key=True),
        sa.Column("component", sa.String(length=80), nullable=False),
        sa.Column("suggested_checks", sa.Text(), nullable=True),
        sa.Column("notes", sa.Text(), nullable=True),
    )

    op.create_table(
        "assessments",
        sa.Column("id", sa.String(length=36), primary_key=True),
        sa.Column("product_id", sa.String(length=36), sa.ForeignKey("products.id", ondelete="SET NULL"), nullable=True),
        sa.Column("category", sa.String(length=20), nullable=False),
        sa.Column("brand", sa.String(length=120), nullable=True),
        sa.Column("model_name", sa.String(length=180), nullable=True),
        sa.Column("purchase_year", sa.Integer(), nullable=True),
        sa.Column("symptoms", sa.JSON(), nullable=False),
        sa.Column("result_json", sa.JSON(), nullable=False),
        sa.Column("scoring_method_version", sa.String(length=80), nullable=False),
        sa.Column("cv_model_version", sa.String(length=180), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("category IN ('smartphone', 'tablet')", name="ck_assessments_category"),
        sa.CheckConstraint("purchase_year IS NULL OR purchase_year BETWEEN 1990 AND 2100", name="ck_assessment_purchase_year_range"),
    )
    op.create_index("ix_assessments_product_id", "assessments", ["product_id"])
    op.create_index("ix_assessments_created_at", "assessments", ["created_at"])


def downgrade() -> None:
    op.drop_index("ix_assessments_created_at", table_name="assessments")
    op.drop_index("ix_assessments_product_id", table_name="assessments")
    op.drop_table("assessments")
    op.drop_table("fault_catalogue")
    op.drop_index("ix_components_product_id", table_name="components")
    op.drop_table("components")
    op.drop_index("ix_replacement_prices_product_id", table_name="replacement_prices")
    op.drop_table("replacement_prices")
    op.drop_index("ix_repair_costs_component", table_name="repair_costs")
    op.drop_index("ix_repair_costs_product_id", table_name="repair_costs")
    op.drop_table("repair_costs")
    op.drop_index("ix_repairability_evidence_product_id", table_name="repairability_evidence")
    op.drop_table("repairability_evidence")
    op.drop_table("repairability_profiles")
    op.drop_index("ix_products_model_name", table_name="products")
    op.drop_index("ix_products_brand", table_name="products")
    op.drop_index("ix_products_category", table_name="products")
    op.drop_table("products")

