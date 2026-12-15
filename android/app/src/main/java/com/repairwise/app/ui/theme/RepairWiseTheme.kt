package com.repairwise.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val RepairWiseColors = lightColorScheme(
    primary = Color(0xFF176B56),
    onPrimary = Color.White,
    primaryContainer = Color(0xFFD8F1E7),
    onPrimaryContainer = Color(0xFF062E23),
    secondary = Color(0xFF52665E),
    onSecondary = Color.White,
    tertiary = Color(0xFFB7D66C),
    onTertiary = Color(0xFF202A13),
    background = Color(0xFFF6F8F5),
    surface = Color(0xFFFFFFFF),
    surfaceVariant = Color(0xFFE9EFEB),
    onSurface = Color(0xFF17221D),
    onSurfaceVariant = Color(0xFF52615A),
    outline = Color(0xFFD8E2DB),
    error = Color(0xFFB3261E),
)

@Composable
fun RepairWiseTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = RepairWiseColors, content = content)
}

