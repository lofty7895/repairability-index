package com.repairwise.app.data.remote.dto

import kotlinx.serialization.Serializable

@Serializable
data class ProductSummary(
    val id: String,
    val category: String,
    val brand: String,
    @kotlinx.serialization.SerialName("model_name") val modelName: String,
)

@Serializable
data class BoxDto(val x: Double, val y: Double, val width: Double, val height: Double)

@Serializable
data class DetectionDto(
    @kotlinx.serialization.SerialName("class_name") val className: String,
    val confidence: Double,
    val box: BoxDto,
)

@Serializable
data class VisibleDamageDto(
    val model: String? = null,
    val status: String,
    val detections: List<DetectionDto> = emptyList(),
    val interpretation: String,
)

@Serializable
data class RepairabilityDto(
    @kotlinx.serialization.SerialName("score_100") val score100: Double? = null,
    @kotlinx.serialization.SerialName("score_5") val score5: Double? = null,
    val dimensions: Map<String, Int?> = emptyMap(),
    val coverage: String,
    @kotlinx.serialization.SerialName("framework_label") val frameworkLabel: String,
    @kotlinx.serialization.SerialName("weight_version") val weightVersion: String? = null,
    @kotlinx.serialization.SerialName("data_confidence") val dataConfidence: String,
    @kotlinx.serialization.SerialName("last_verified") val lastVerified: String? = null,
    val evidence: List<EvidenceDto> = emptyList(),
)

@Serializable
data class EvidenceDto(
    val dimension: String,
    val claim: String,
    @kotlinx.serialization.SerialName("source_url") val sourceUrl: String,
    @kotlinx.serialization.SerialName("source_date") val sourceDate: String? = null,
    @kotlinx.serialization.SerialName("checked_at") val checkedAt: String? = null,
    val confidence: String,
    @kotlinx.serialization.SerialName("evidence_type") val evidenceType: String,
)

@Serializable
data class PriceObservationDto(
    @kotlinx.serialization.SerialName("amount_inr") val amountInr: Double,
    val region: String? = null,
    @kotlinx.serialization.SerialName("observed_at") val observedAt: String,
    @kotlinx.serialization.SerialName("source_url") val sourceUrl: String,
    @kotlinx.serialization.SerialName("source_name") val sourceName: String? = null,
)

@Serializable
data class EconomicsDto(
    @kotlinx.serialization.SerialName("estimated_repair_cost_inr") val estimatedRepairCostInr: Double? = null,
    @kotlinx.serialization.SerialName("estimated_replacement_cost_inr") val estimatedReplacementCostInr: Double? = null,
    @kotlinx.serialization.SerialName("repair_cost_ratio") val repairCostRatio: Double? = null,
    val recommendation: String,
    val explanation: String,
    @kotlinx.serialization.SerialName("repair_cost_source") val repairCostSource: PriceObservationDto? = null,
    @kotlinx.serialization.SerialName("replacement_price_source") val replacementPriceSource: PriceObservationDto? = null,
)

@Serializable
data class SustainabilityDto(
    @kotlinx.serialization.SerialName("potential_device_mass_avoided_kg") val potentialDeviceMassAvoidedKg: Double? = null,
    @kotlinx.serialization.SerialName("potential_replacement_avoided") val potentialReplacementAvoided: Boolean? = null,
    @kotlinx.serialization.SerialName("calculation_status") val calculationStatus: String,
    val assumption: String,
)

@Serializable
data class ProductAssessmentDto(
    val id: String? = null,
    val category: String,
    val brand: String? = null,
    @kotlinx.serialization.SerialName("model_name") val modelName: String? = null,
    @kotlinx.serialization.SerialName("purchase_year") val purchaseYear: Int? = null,
)

@Serializable
data class AssessmentResponse(
    @kotlinx.serialization.SerialName("assessment_id") val assessmentId: String,
    val status: String,
    @kotlinx.serialization.SerialName("created_at") val createdAt: String,
    val product: ProductAssessmentDto,
    @kotlinx.serialization.SerialName("visible_damage") val visibleDamage: VisibleDamageDto,
    val repairability: RepairabilityDto,
    val economics: EconomicsDto,
    val sustainability: SustainabilityDto,
    val disclaimer: String,
)

@Serializable
data class SymptomsPayload(
    val symptoms: List<String>,
    val description: String? = null,
)

