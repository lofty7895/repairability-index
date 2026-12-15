package com.repairwise.app.data.remote

import com.repairwise.app.data.remote.dto.AssessmentResponse
import com.repairwise.app.data.remote.dto.ProductSummary
import okhttp3.MultipartBody
import okhttp3.RequestBody
import retrofit2.http.GET
import retrofit2.http.Multipart
import retrofit2.http.POST
import retrofit2.http.Part
import retrofit2.http.Path
import retrofit2.http.Query

interface RepairWiseApi {
    @GET("api/v1/health")
    suspend fun health(): Map<String, String>

    @GET("api/v1/catalog/products")
    suspend fun searchProducts(
        @Query("category") category: String,
        @Query("query") query: String,
        @Query("limit") limit: Int = 20,
    ): List<ProductSummary>

    @Multipart
    @POST("api/v1/assessments")
    suspend fun createAssessment(
        @Part image: MultipartBody.Part,
        @Part("category") category: RequestBody,
        @Part("brand") brand: RequestBody?,
        @Part("model_name") modelName: RequestBody?,
        @Part("product_id") productId: RequestBody?,
        @Part("purchase_year") purchaseYear: RequestBody?,
        @Part("symptoms_json") symptomsJson: RequestBody,
    ): AssessmentResponse

    @GET("api/v1/assessments/{assessmentId}")
    suspend fun getAssessment(@Path("assessmentId") assessmentId: String): AssessmentResponse
}

