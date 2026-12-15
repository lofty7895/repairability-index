package com.repairwise.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import com.repairwise.app.ui.RepairWiseApp
import com.repairwise.app.ui.theme.RepairWiseTheme
import com.repairwise.app.viewmodel.AssessmentViewModel

class MainActivity : ComponentActivity() {
    private val viewModel: AssessmentViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            RepairWiseTheme {
                RepairWiseApp(viewModel = viewModel)
            }
        }
    }
}

