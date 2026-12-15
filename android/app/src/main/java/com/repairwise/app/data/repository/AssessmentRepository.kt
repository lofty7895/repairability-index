package com.repairwise.app.data.repository

import android.content.ContentResolver
import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.net.Uri
import androidx.exifinterface.media.ExifInterface
import com.repairwise.app.data.remote.ApiClient
import com.repairwise.app.data.remote.dto.AssessmentResponse
import com.repairwise.app.data.remote.dto.ProductSummary
import com.repairwise.app.data.remote.dto.SymptomsPayload
import java.io.File
import java.io.IOException
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.MultipartBody
import okhttp3.RequestBody.Companion.asRequestBody
import okhttp3.RequestBody.Companion.toRequestBody

class AssessmentRepository(private val context: Context) {
    private val api = ApiClient.api
    private val json = Json { explicitNulls = false }

    suspend fun searchProducts(category: String, query: String): List<ProductSummary> =
        api.searchProducts(category = category, query = query)

    suspend fun getAssessment(id: String): AssessmentResponse = api.getAssessment(id)

    suspend fun submit(
        imageUri: Uri,
        category: String,
        brand: String,
        modelName: String,
        productId: String?,
        purchaseYear: String?,
        symptoms: List<String>,
        description: String,
    ): AssessmentResponse {
        val imageFile = compressForUpload(context.contentResolver, imageUri, context.cacheDir)
        try {
            val imagePart = MultipartBody.Part.createFormData(
                name = "image",
                filename = imageFile.name,
                body = imageFile.asRequestBody("image/jpeg".toMediaType()),
            )
            fun form(value: String) = value.toRequestBody("text/plain".toMediaType())
            val yearBody = purchaseYear?.toIntOrNull()?.let { form(it.toString()) }
            val symptomBody = json.encodeToString(SymptomsPayload(symptoms, description.ifBlank { null }))
                .toRequestBody("application/json".toMediaType())
            return api.createAssessment(
                image = imagePart,
                category = form(category),
                brand = brand.trim().takeIf(String::isNotEmpty)?.let(::form),
                modelName = modelName.trim().takeIf(String::isNotEmpty)?.let(::form),
                productId = productId?.let(::form),
                purchaseYear = yearBody,
                symptomsJson = symptomBody,
            )
        } finally {
            imageFile.delete()
        }
    }

    private fun compressForUpload(contentResolver: ContentResolver, uri: Uri, cacheDir: File): File {
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, bounds) }
            ?: throw IOException("The selected image could not be opened.")
        if (bounds.outWidth <= 0 || bounds.outHeight <= 0) throw IOException("The selected file is not a readable image.")

        var sample = 1
        while (maxOf(bounds.outWidth, bounds.outHeight) / sample > MAX_IMAGE_DIMENSION * 2) sample *= 2
        val bitmap = BitmapFactory.Options().run {
            inSampleSize = sample
            contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, this) }
        } ?: throw IOException("The selected image could not be decoded.")
        val orientation = contentResolver.openInputStream(uri)?.use { ExifInterface(it).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL) }
            ?: ExifInterface.ORIENTATION_NORMAL
        val oriented = applyOrientation(bitmap, orientation)
        val scale = minOf(1f, MAX_IMAGE_DIMENSION.toFloat() / maxOf(oriented.width, oriented.height))
        val resized = if (scale < 1f) Bitmap.createScaledBitmap(oriented, (oriented.width * scale).toInt(), (oriented.height * scale).toInt(), true) else oriented
        val output = File.createTempFile("repairwise-", ".jpg", cacheDir)
        output.outputStream().use { stream ->
            if (!resized.compress(Bitmap.CompressFormat.JPEG, 82, stream)) {
                output.delete()
                throw IOException("The selected image could not be prepared.")
            }
        }
        if (oriented !== bitmap) oriented.recycle()
        if (resized !== oriented) resized.recycle()
        bitmap.recycle()
        return output
    }

    private fun applyOrientation(bitmap: Bitmap, orientation: Int): Bitmap {
        val matrix = Matrix()
        when (orientation) {
            ExifInterface.ORIENTATION_ROTATE_90 -> matrix.setRotate(90f)
            ExifInterface.ORIENTATION_ROTATE_180 -> matrix.setRotate(180f)
            ExifInterface.ORIENTATION_ROTATE_270 -> matrix.setRotate(270f)
            ExifInterface.ORIENTATION_FLIP_HORIZONTAL -> matrix.setScale(-1f, 1f)
            ExifInterface.ORIENTATION_FLIP_VERTICAL -> matrix.setScale(1f, -1f)
            ExifInterface.ORIENTATION_TRANSPOSE -> { matrix.setRotate(90f); matrix.postScale(-1f, 1f) }
            ExifInterface.ORIENTATION_TRANSVERSE -> { matrix.setRotate(270f); matrix.postScale(-1f, 1f) }
            else -> return bitmap
        }
        return Bitmap.createBitmap(bitmap, 0, 0, bitmap.width, bitmap.height, matrix, true)
    }

    private companion object {
        const val MAX_IMAGE_DIMENSION = 1280
    }
}

