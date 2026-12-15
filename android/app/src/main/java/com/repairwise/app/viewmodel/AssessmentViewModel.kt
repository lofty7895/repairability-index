package com.repairwise.app.viewmodel

import android.app.Application
import android.net.Uri
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.repairwise.app.data.remote.dto.AssessmentResponse
import com.repairwise.app.data.remote.dto.ProductSummary
import com.repairwise.app.data.repository.AssessmentRepository
import java.io.IOException
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import retrofit2.HttpException

data class AssessmentUiState(
    val category: String = "smartphone",
    val brand: String = "",
    val modelName: String = "",
    val searchText: String = "",
    val products: List<ProductSummary> = emptyList(),
    val selectedProductId: String? = null,
    val imageUri: Uri? = null,
    val symptoms: Set<String> = emptySet(),
    val description: String = "",
    val isSearching: Boolean = false,
    val isSubmitting: Boolean = false,
    val error: String? = null,
    val result: AssessmentResponse? = null,
)

class AssessmentViewModel(application: Application) : AndroidViewModel(application) {
    private val repository = AssessmentRepository(application.applicationContext)
    private val mutableState = MutableStateFlow(AssessmentUiState())
    val state: StateFlow<AssessmentUiState> = mutableState.asStateFlow()

    fun setCategory(category: String) {
        mutableState.update {
            it.copy(category = category, brand = "", modelName = "", selectedProductId = null, products = emptyList(), searchText = "")
        }
    }

    fun setBrand(brand: String) = mutableState.update { it.copy(brand = brand, selectedProductId = null) }
    fun setModelName(model: String) = mutableState.update { it.copy(modelName = model, selectedProductId = null) }
    fun setSearchText(value: String) = mutableState.update { it.copy(searchText = value, error = null) }
    fun setImage(uri: Uri?) = mutableState.update { it.copy(imageUri = uri, error = null) }
    fun showError(message: String) = mutableState.update { it.copy(error = message) }
    fun setDescription(value: String) = mutableState.update { it.copy(description = value.take(1000)) }

    fun toggleSymptom(code: String) = mutableState.update { current ->
        val next = if (code in current.symptoms) current.symptoms - code else current.symptoms + code
        current.copy(symptoms = next.take(12).toSet())
    }

    fun setSymptoms(codes: Set<String>) = mutableState.update { it.copy(symptoms = codes) }

    fun selectProduct(product: ProductSummary) {
        mutableState.update {
            it.copy(
                category = product.category,
                brand = product.brand,
                modelName = product.modelName,
                selectedProductId = product.id,
                products = emptyList(),
                searchText = "",
            )
        }
    }

    fun searchProducts() {
        val current = state.value
        if (current.searchText.isBlank()) {
            mutableState.update { it.copy(products = emptyList(), error = "Enter a brand or model to search the catalogue.") }
            return
        }
        mutableState.update { it.copy(isSearching = true, error = null) }
        viewModelScope.launch {
            runCatching { repository.searchProducts(current.category, current.searchText.trim()) }
                .onSuccess { products ->
                    mutableState.update {
                        it.copy(isSearching = false, products = products, error = if (products.isEmpty()) "No exact catalogue match. You can continue with the model entered." else null)
                    }
                }
                .onFailure { error ->
                    mutableState.update { it.copy(isSearching = false, error = friendlyError(error)) }
                }
        }
    }

    fun submit() {
        val current = state.value
        if (current.imageUri == null) {
            mutableState.update { it.copy(error = "Choose a photo of the device to continue.") }
            return
        }
        mutableState.update { it.copy(isSubmitting = true, error = null, result = null) }
        viewModelScope.launch {
            runCatching {
                repository.submit(
                    imageUri = current.imageUri,
                    category = current.category,
                    brand = current.brand,
                    modelName = current.modelName,
                    productId = current.selectedProductId,
                    purchaseYear = null,
                    symptoms = current.symptoms.toList(),
                    description = current.description,
                )
            }.onSuccess { response ->
                mutableState.update { it.copy(isSubmitting = false, result = response, error = null) }
            }.onFailure { error ->
                mutableState.update { it.copy(isSubmitting = false, error = friendlyError(error)) }
            }
        }
    }

    fun clearError() = mutableState.update { it.copy(error = null) }

    fun reset() {
        val category = state.value.category
        mutableState.update { AssessmentUiState(category = category) }
    }

    private fun friendlyError(error: Throwable): String = when (error) {
        is IOException -> "Can't reach RepairWise right now. Start the backend and check the API address."
        is HttpException -> when (error.code()) {
            413 -> "The selected image is too large. Choose a smaller photo."
            415 -> "Use a JPEG, PNG, or WebP photo."
            422 -> "Some assessment details were not accepted. Check the selected product and try again."
            else -> "RepairWise returned an error (${error.code()}). Please try again."
        }
        else -> error.message?.takeIf(String::isNotBlank) ?: "Something went wrong. Please try again."
    }
}

