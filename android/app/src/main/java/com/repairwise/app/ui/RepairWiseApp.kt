package com.repairwise.app.ui

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContentTransitionScope
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.EnterTransition
import androidx.compose.animation.ExitTransition
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.AddAPhoto
import androidx.compose.material.icons.filled.BatteryAlert
import androidx.compose.material.icons.filled.BarChart
import androidx.compose.material.icons.filled.Balance
import androidx.compose.material.icons.filled.CameraAlt
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.DeviceThermostat
import androidx.compose.material.icons.filled.DevicesOther
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.FlashOn
import androidx.compose.material.icons.filled.FileDownload
import androidx.compose.material.icons.filled.ErrorOutline
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Menu
import androidx.compose.material.icons.filled.MoreHoriz
import androidx.compose.material.icons.filled.NotificationsNone
import androidx.compose.material.icons.filled.Replay
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Smartphone
import androidx.compose.material.icons.filled.TabletMac
import androidx.compose.material.icons.filled.Spa
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.drawscope.rotate as drawRotate
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.platform.LocalContext
import android.net.Uri
import androidx.core.content.FileProvider
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavBackStackEntry
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.repairwise.app.data.remote.dto.AssessmentResponse
import com.repairwise.app.data.remote.dto.ProductSummary
import com.repairwise.app.viewmodel.AssessmentUiState
import com.repairwise.app.viewmodel.AssessmentViewModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.text.NumberFormat
import java.io.File
import java.util.Locale

private object Screen {
    const val Home = "home"
    const val Product = "product"
    const val Details = "details"
    const val Loading = "loading"
    const val Result = "result"
}

private val AppGreen = Color(0xFF176B56)
private val DeepGreen = Color(0xFF0B4035)
private val Ink = Color(0xFF17221D)
private val Muted = Color(0xFF52615A)
private val SoftMint = Color(0xFFD8F1E7)
private val PaleMint = Color(0xFFEAF4ED)
private val WarmAccent = Color(0xFFB7D66C)

private fun enterRight(): AnimatedContentTransitionScope<NavBackStackEntry>.() -> EnterTransition? = {
    fadeIn(tween(250)) + slideInHorizontally(tween(310, easing = FastOutSlowInEasing)) { it / 12 }
}

private fun enterLeft(): AnimatedContentTransitionScope<NavBackStackEntry>.() -> EnterTransition? = {
    fadeIn(tween(230)) + slideInHorizontally(tween(290, easing = FastOutSlowInEasing)) { -it / 14 }
}

private fun exitLeft(): AnimatedContentTransitionScope<NavBackStackEntry>.() -> ExitTransition? = {
    fadeOut(tween(170)) + slideOutHorizontally(tween(210, easing = FastOutSlowInEasing)) { -it / 18 }
}

private fun exitRight(): AnimatedContentTransitionScope<NavBackStackEntry>.() -> ExitTransition? = {
    fadeOut(tween(170)) + slideOutHorizontally(tween(210, easing = FastOutSlowInEasing)) { it / 18 }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RepairWiseApp(viewModel: AssessmentViewModel) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val navController = rememberNavController()
    val entry by navController.currentBackStackEntryAsState()
    val route = entry?.destination?.route ?: Screen.Home
    val title = when (route) {
        Screen.Product -> "Your device"
        Screen.Details -> "Damage and symptoms"
        Screen.Loading -> "Assessment"
        Screen.Result -> "Your assessment"
        else -> "RepairWise"
    }
    LaunchedEffect(route, state.isSubmitting, state.result, state.error) {
        if (route == Screen.Loading) {
            when {
                state.result != null -> navController.navigate(Screen.Result) {
                    popUpTo(Screen.Loading) { inclusive = true }
                }
                !state.isSubmitting -> navController.popBackStack()
            }
        }
    }

    Scaffold(
        topBar = {
            if (route != Screen.Home && route != Screen.Loading && route != Screen.Product && route != Screen.Result && route != Screen.Details) {
                TopAppBar(
                    title = {
                        Column(verticalArrangement = Arrangement.spacedBy(1.dp)) {
                            Text(title, fontWeight = FontWeight.SemiBold)
                            if (route == Screen.Product || route == Screen.Details) {
                                Text(if (route == Screen.Product) "DEVICE CHECK" else "DAMAGE CHECK", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                    },
                    navigationIcon = {
                        IconButton(onClick = { navController.popBackStack() }) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                        }
                    },
                    colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.colorScheme.background, titleContentColor = MaterialTheme.colorScheme.onSurface),
                )
            }
        },
        containerColor = MaterialTheme.colorScheme.background,
    ) { insets ->
        NavHost(
            navController = navController,
            startDestination = Screen.Home,
            modifier = Modifier.padding(insets),
        ) {
            composable(
                Screen.Home,
                enterTransition = enterLeft(),
                exitTransition = exitLeft(),
                popEnterTransition = enterLeft(),
                popExitTransition = exitRight(),
            ) {
                HomeScreen(onStart = {
                    viewModel.reset()
                    navController.navigate(Screen.Product)
                })
            }
            composable(
                Screen.Product,
                enterTransition = enterRight(),
                exitTransition = exitLeft(),
                popEnterTransition = enterLeft(),
                popExitTransition = exitRight(),
            ) {
                ProductScreen(
                    state = state,
                    onBack = { navController.popBackStack() },
                    onCategory = viewModel::setCategory,
                    onBrand = viewModel::setBrand,
                    onModel = viewModel::setModelName,
                    onSearch = viewModel::setSearchText,
                    onSearchSubmit = viewModel::searchProducts,
                    onSelect = viewModel::selectProduct,
                    onClearError = viewModel::clearError,
                    onContinue = { navController.navigate(Screen.Details) },
                )
            }
            composable(
                Screen.Details,
                enterTransition = enterRight(),
                exitTransition = exitLeft(),
                popEnterTransition = enterLeft(),
                popExitTransition = exitRight(),
            ) {
                DetailsScreen(
                    state = state,
                    viewModel = viewModel,
                    onBack = { navController.popBackStack() },
                    onContinue = {
                        viewModel.submit()
                        navController.navigate(Screen.Loading)
                    },
                )
            }
            composable(
                Screen.Loading,
                enterTransition = enterRight(),
                exitTransition = exitLeft(),
                popEnterTransition = enterLeft(),
                popExitTransition = exitRight(),
            ) {
                LoadingScreen()
            }
            composable(
                Screen.Result,
                enterTransition = enterRight(),
                exitTransition = exitLeft(),
                popEnterTransition = enterLeft(),
                popExitTransition = exitRight(),
            ) {
                state.result?.let { response ->
                    ResultScreen(response = response, imageUri = state.imageUri, onBack = { navController.popBackStack() }, onRestart = {
                        viewModel.reset()
                        navController.navigate(Screen.Home) {
                            popUpTo(Screen.Home) { inclusive = true }
                        }
                    })
                } ?: LoadingScreen()
            }
        }
    }
}

@Composable
private fun HomeScreen(onStart: () -> Unit) {
    Column(
        modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 16.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        HomeBrandHeader()

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(252.dp)
                .clip(RoundedCornerShape(32.dp))
                .background(Brush.linearGradient(listOf(Color(0xFFF6FAF2), Color(0xFFE7F3DF), Color(0xFFDDF0DC))))
                .padding(20.dp),
        ) {
            Canvas(Modifier.fillMaxSize()) {
                val wave = Path().apply {
                    moveTo(0f, size.height * 0.84f)
                    cubicTo(size.width * 0.2f, size.height * 0.72f, size.width * 0.28f, size.height * 0.94f, size.width * 0.55f, size.height * 0.84f)
                    cubicTo(size.width * 0.78f, size.height * 0.75f, size.width * 0.8f, size.height * 0.88f, size.width, size.height * 0.7f)
                    lineTo(size.width, size.height)
                    lineTo(0f, size.height)
                    close()
                }
                drawPath(wave, Color.White.copy(alpha = 0.5f))
            }
            Column(
                modifier = Modifier.align(Alignment.TopStart).fillMaxWidth(0.56f),
                verticalArrangement = Arrangement.spacedBy(9.dp),
            ) {
                Surface(shape = CircleShape, color = Color.White.copy(alpha = 0.9f), contentColor = DeepGreen, shadowElevation = 3.dp) {
                    Row(Modifier.padding(horizontal = 10.dp, vertical = 7.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(Icons.Default.Spa, contentDescription = null, tint = Color(0xFF4D9B16), modifier = Modifier.size(16.dp))
                        Text("SUSTAINABLE TECHNOLOGY", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, maxLines = 1)
                    }
                }
                Column(verticalArrangement = Arrangement.spacedBy((-9).dp)) {
                    Text("Repair or", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.Black, fontStyle = androidx.compose.ui.text.font.FontStyle.Italic, color = DeepGreen, maxLines = 1)
                    Text("Replace?", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.Black, fontStyle = androidx.compose.ui.text.font.FontStyle.Italic, color = Color(0xFF358B0E), maxLines = 1)
                }
                Canvas(Modifier.fillMaxWidth(0.94f).height(10.dp)) {
                    drawLine(Color(0xFF74B947), Offset(0f, size.height * 0.75f), Offset(size.width * 0.9f, size.height * 0.25f), strokeWidth = 4.dp.toPx(), cap = StrokeCap.Round)
                }
                Text(
                    "Make an informed decision about your device with repairability insights and cost comparisons.",
                    modifier = Modifier.fillMaxWidth(0.98f),
                    style = MaterialTheme.typography.bodyMedium,
                    color = Ink,
                )
            }
            HeroPhoneIllustration(Modifier.align(Alignment.BottomEnd).width(172.dp).height(214.dp))
        }

        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Button(
                onClick = onStart,
                modifier = Modifier.fillMaxWidth().height(56.dp),
                shape = RoundedCornerShape(40.dp),
                contentPadding = PaddingValues(horizontal = 22.dp),
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF075536), contentColor = Color.White),
            ) {
                Icon(Icons.Default.AddAPhoto, contentDescription = null)
                Spacer(Modifier.width(16.dp))
                Box(Modifier.width(1.dp).height(32.dp).background(Color.White.copy(alpha = 0.5f)))
                Spacer(Modifier.width(16.dp))
                Text("Assess a Device", fontWeight = FontWeight.SemiBold)
                Spacer(Modifier.weight(1f))
                Surface(shape = CircleShape, color = Color(0xFF49A91E), modifier = Modifier.size(38.dp)) {
                    Box(contentAlignment = Alignment.Center) { Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null, tint = Color.White) }
                }
            }
        }

        Column(verticalArrangement = Arrangement.spacedBy(9.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                Box(Modifier.width(4.dp).height(32.dp).clip(CircleShape).background(Color(0xFF4A9D19)))
                Text("What RepairWise helps you understand", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, color = Ink, maxLines = 2)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                HomeBenefitCard("Repairability\nIndex", "How repair-friendly your device is.", Icons.Default.BarChart, Modifier.weight(1f))
                HomeBenefitCard("Repair vs\nReplace", "Compare cost, life and practicality.", Icons.Default.Balance, Modifier.weight(1f))
                HomeBenefitCard("Sustainability\nImpact", "Understand the environmental benefit.", Icons.Default.Spa, Modifier.weight(1f))
            }
        }

        Surface(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(24.dp), color = Color(0xFFF2F6EE), shadowElevation = 2.dp) {
            Row(
                modifier = Modifier.padding(13.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Surface(shape = RoundedCornerShape(16.dp), color = Color(0xFFE5F4D7), modifier = Modifier.size(46.dp)) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(Icons.Default.Shield, contentDescription = null, tint = AppGreen)
                    }
                }
                Box(Modifier.width(1.dp).height(45.dp).background(Color(0xFFB6DFA2)))
                Text(
                    "RepairWise provides estimates based on available product information and reported symptoms. It is not a certified repair diagnosis.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = Ink,
                    lineHeight = MaterialTheme.typography.bodyMedium.lineHeight,
                )
            }
        }
        Spacer(Modifier.height(4.dp))
    }
}

@Composable
private fun HomeBrandHeader() {
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Box(Modifier.size(52.dp), contentAlignment = Alignment.Center) {
            Icon(Icons.Default.Spa, contentDescription = null, tint = Color(0xFF398E13), modifier = Modifier.size(50.dp))
            Icon(Icons.Default.Tune, contentDescription = null, tint = Color.White, modifier = Modifier.size(21.dp))
        }
        Column(Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Repair", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Black, color = DeepGreen)
                Text("Wise", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Black, color = Color(0xFF398E13))
            }
            Text("S M A R T E R   R E P A I R   D E C I S I O N S", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = Ink, maxLines = 1, overflow = TextOverflow.Clip)
        }
        Surface(shape = RoundedCornerShape(15.dp), color = Color(0xFFF2F7ED), modifier = Modifier.size(42.dp)) {
            Box(contentAlignment = Alignment.Center) {
                Icon(Icons.Default.NotificationsNone, contentDescription = "Notifications", tint = DeepGreen)
                Surface(Modifier.align(Alignment.TopEnd).padding(7.dp).size(7.dp), shape = CircleShape, color = Color(0xFF398E13)) {}
            }
        }
        Surface(shape = RoundedCornerShape(15.dp), color = Color(0xFFF2F7ED), modifier = Modifier.size(42.dp)) {
            Box(contentAlignment = Alignment.Center) { Icon(Icons.Default.Menu, contentDescription = "Menu", tint = DeepGreen) }
        }
    }
}

@Composable
private fun HomeBenefitCard(title: String, description: String, icon: androidx.compose.ui.graphics.vector.ImageVector, modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier.height(150.dp),
        shape = RoundedCornerShape(24.dp),
        color = Color(0xFFFFFEFC),
        border = BorderStroke(1.dp, Color.White),
        shadowElevation = 3.dp,
    ) {
        Column(Modifier.fillMaxWidth().padding(horizontal = 7.dp, vertical = 11.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Surface(shape = RoundedCornerShape(15.dp), color = Color(0xFFEAF6DD), modifier = Modifier.size(42.dp)) {
                Box(contentAlignment = Alignment.Center) { Icon(icon, contentDescription = null, tint = Color(0xFF3F9718), modifier = Modifier.size(27.dp)) }
            }
            Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold, color = Ink, textAlign = androidx.compose.ui.text.style.TextAlign.Center, lineHeight = MaterialTheme.typography.titleSmall.lineHeight)
            Text(description, style = MaterialTheme.typography.labelMedium, color = Muted, textAlign = androidx.compose.ui.text.style.TextAlign.Center, maxLines = 3, overflow = TextOverflow.Ellipsis)
        }
    }
}

@Composable
private fun HeroPhoneIllustration(modifier: Modifier = Modifier) {
    Canvas(modifier) {
        val scale = size.width / 172f
        fun p(x: Float, y: Float) = Offset(x * scale, y * scale)
        // Soft pedestal
        drawOval(Brush.verticalGradient(listOf(Color(0xFFFFFFFF), Color(0xFFDDE8CF))), p(8f, 174f), Size(158f * scale, 35f * scale))
        drawRoundRect(Brush.verticalGradient(listOf(Color(0xFFFDFEF7), Color(0xFFCAD9BB))), p(8f, 184f), Size(158f * scale, 28f * scale), CornerRadius(13f * scale))
        drawRotate(-36f, pivot = p(151f, 24f)) {
            drawOval(Color(0xFF78B83E), p(133f, 12f), Size(42f * scale, 15f * scale))
            drawLine(Color(0xFFB7DF81), p(136f, 19f), p(169f, 19f), 1f * scale)
        }
        drawRotate(28f, pivot = p(22f, 151f)) {
            drawOval(Color(0xFF79B93B), p(3f, 143f), Size(42f * scale, 15f * scale))
            drawLine(Color(0xFFB7DF81), p(5f, 150f), p(42f, 150f), 1f * scale)
        }
        // Floating green circular arrows behind the phone
        val loop = Path().apply {
            moveTo(28f * scale, 115f * scale)
            cubicTo(5f * scale, 91f * scale, 20f * scale, 58f * scale, 57f * scale, 48f * scale)
            cubicTo(102f * scale, 36f * scale, 143f * scale, 61f * scale, 145f * scale, 93f * scale)
        }
        drawPath(loop, Color(0xFF55B80C), style = Stroke(width = 13f * scale, cap = StrokeCap.Round))
        val arrowTop = Path().apply { moveTo(139f * scale, 79f * scale); lineTo(158f * scale, 97f * scale); lineTo(134f * scale, 104f * scale); close() }
        drawPath(arrowTop, Color(0xFF9BE638))
        val phoneTop = p(57f, 16f)
        val phoneSize = Size(78f * scale, 158f * scale)
        drawRotate(8f, pivot = p(96f, 94f)) {
            drawRoundRect(Color(0xFF111C19), phoneTop, phoneSize, CornerRadius(18f * scale))
            drawRoundRect(Brush.linearGradient(listOf(Color(0xFF667B73), Color(0xFF142B27), Color(0xFF243E37)), phoneTop, p(132f, 170f)), p(61f, 20f), Size(70f * scale, 150f * scale), CornerRadius(15f * scale))
            drawRoundRect(Color(0xFF07100E), p(87f, 20f), Size(19f * scale, 4f * scale), CornerRadius(3f * scale))
            val crack = Color.White.copy(alpha = 0.8f)
            drawLine(crack, p(97f, 92f), p(65f, 53f), 1.2f * scale)
            drawLine(crack, p(97f, 92f), p(123f, 46f), 1.1f * scale)
            drawLine(crack, p(97f, 92f), p(68f, 117f), 1f * scale)
            drawLine(crack, p(97f, 92f), p(127f, 126f), 1f * scale)
            drawLine(crack, p(97f, 92f), p(87f, 36f), 1f * scale)
            drawLine(crack, p(97f, 92f), p(96f, 151f), 1f * scale)
            drawCircle(Color.White, 2.2f * scale, p(97f, 92f))
        }
        val returnArrow = Path().apply {
            moveTo(145f * scale, 121f * scale)
            cubicTo(137f * scale, 151f * scale, 100f * scale, 162f * scale, 69f * scale, 148f * scale)
            lineTo(48f * scale, 136f * scale)
        }
        drawPath(returnArrow, Color(0xFF65C819), style = Stroke(width = 12f * scale, cap = StrokeCap.Round))
        val arrowBottom = Path().apply { moveTo(55f * scale, 123f * scale); lineTo(38f * scale, 134f * scale); lineTo(54f * scale, 148f * scale); close() }
        drawPath(arrowBottom, Color(0xFFB8F240))
    }
}

@Composable
private fun DeviceArtwork(modifier: Modifier = Modifier) {
    Box(modifier = modifier.size(width = 112.dp, height = 160.dp)) {
        Surface(
            modifier = Modifier.align(Alignment.Center).size(width = 88.dp, height = 142.dp).rotate(8f),
            shape = RoundedCornerShape(23.dp),
            color = Color(0xFF082F28),
            border = BorderStroke(1.dp, Color.White.copy(alpha = 0.34f)),
        ) {
            Column(
                modifier = Modifier.padding(8.dp).clip(RoundedCornerShape(16.dp)).background(
                    Brush.verticalGradient(listOf(Color(0xFF4A9A78), WarmAccent)),
                ),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center,
            ) {
                Surface(shape = CircleShape, color = Color.White.copy(alpha = 0.22f), modifier = Modifier.size(42.dp)) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(Icons.Default.DevicesOther, contentDescription = null, tint = Color.White, modifier = Modifier.size(24.dp))
                    }
                }
                Spacer(Modifier.height(9.dp))
                Surface(shape = CircleShape, color = Color.White.copy(alpha = 0.72f), modifier = Modifier.width(34.dp).height(4.dp)) {}
            }
        }
        Surface(
            modifier = Modifier.align(Alignment.TopEnd).rotate(-5f),
            shape = RoundedCornerShape(12.dp),
            color = Color.White,
            shadowElevation = 4.dp,
        ) {
            Row(
                modifier = Modifier.padding(horizontal = 9.dp, vertical = 7.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(5.dp),
            ) {
                Icon(Icons.Default.CheckCircle, contentDescription = null, tint = AppGreen, modifier = Modifier.size(14.dp))
                Text("CHECK", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = DeepGreen)
            }
        }
    }
}

@Composable
private fun MiniStepCard(number: String, title: String, subtitle: String, modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier.height(105.dp),
        shape = RoundedCornerShape(19.dp),
        color = Color.White,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline.copy(alpha = 0.5f)),
    ) {
        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(7.dp)) {
            Surface(shape = CircleShape, color = SoftMint) {
                Text(
                    number,
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = AppGreen,
                )
            }
            Column(verticalArrangement = Arrangement.spacedBy(1.dp)) {
                Text(title, style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.SemiBold, maxLines = 1)
                Text(subtitle, style = MaterialTheme.typography.labelSmall, color = Muted, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
        }
    }
}

@Composable
private fun SectionHeading(title: String, trailing: String? = null) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = Ink)
        trailing?.let { Text(it, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = Muted) }
    }
}

@Composable
private fun ProductScreen(
    state: AssessmentUiState,
    onBack: () -> Unit,
    onCategory: (String) -> Unit,
    onBrand: (String) -> Unit,
    onModel: (String) -> Unit,
    onSearch: (String) -> Unit,
    onSearchSubmit: () -> Unit,
    onSelect: (ProductSummary) -> Unit,
    onClearError: () -> Unit,
    onContinue: () -> Unit,
) {
    Column(
        Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 16.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        ProductPageHeader(onBack)
        Text("Device Details", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.Bold, color = DeepGreen)
        Text("Tell us about your device to get an accurate assessment.", style = MaterialTheme.typography.bodyLarge, color = Muted)
        AssessmentProgress(active = 1)

        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(30.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White.copy(alpha = 0.96f)),
            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        ) {
            Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(17.dp)) {
                ProductStepTitle("1", "Select Device Category")
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    ProductCategoryCard("Smartphone", state.category == "smartphone", Modifier.weight(1f)) { onCategory("smartphone"); onClearError() }
                    ProductCategoryCard("Tablet", state.category == "tablet", Modifier.weight(1f)) { onCategory("tablet"); onClearError() }
                }

                ProductStepTitle("2", "Select Brand")
                OutlinedTextField(
                    value = state.brand,
                    onValueChange = { value -> onBrand(value); onSearch(value) },
                    modifier = Modifier.fillMaxWidth(),
                    placeholder = { Text("Enter a brand or search catalogue") },
                    leadingIcon = { Icon(Icons.Default.Search, contentDescription = null, tint = AppGreen) },
                    trailingIcon = {
                        IconButton(onClick = onSearchSubmit, enabled = !state.isSearching) {
                            if (state.isSearching) CircularProgressIndicator(Modifier.size(21.dp), strokeWidth = 2.dp)
                            else Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = "Search catalogue", tint = Muted)
                        }
                    },
                    singleLine = true,
                    shape = RoundedCornerShape(17.dp),
                    colors = androidx.compose.material3.OutlinedTextFieldDefaults.colors(unfocusedContainerColor = Color.White, focusedContainerColor = Color.White),
                )
                AnimatedVisibility(visible = state.products.isNotEmpty()) {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        state.products.forEach { product -> ProductResultRow(product = product, onClick = { onSelect(product) }) }
                    }
                }
                if (state.searchText.isNotBlank() && !state.isSearching && state.products.isEmpty() && state.error != null) {
                    InlineHint("No catalogue match found. Enter the model details you know.", Icons.Default.Info)
                }

                ProductStepTitle("3", "Select Model")
                OutlinedTextField(
                    value = state.modelName,
                    onValueChange = onModel,
                    modifier = Modifier.fillMaxWidth(),
                    placeholder = { Text("Enter model name") },
                    leadingIcon = { Icon(Icons.Default.Smartphone, contentDescription = null, tint = Muted) },
                    trailingIcon = { Icon(Icons.Default.Search, contentDescription = "Search catalogue", tint = Muted) },
                    singleLine = true,
                    shape = RoundedCornerShape(17.dp),
                    colors = androidx.compose.material3.OutlinedTextFieldDefaults.colors(unfocusedContainerColor = Color.White, focusedContainerColor = Color.White),
                )

            }
        }

        state.error?.takeIf { !(state.searchText.isNotBlank() && state.products.isEmpty()) }?.let { ErrorCard(it) }
        Button(
            onClick = onContinue,
            modifier = Modifier.fillMaxWidth().height(60.dp),
            shape = RoundedCornerShape(40.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF075536), contentColor = Color.White),
        ) {
            Text("Next: Photo & Symptoms", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Spacer(Modifier.width(12.dp))
            Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null)
        }
        Spacer(Modifier.height(8.dp))
    }
}

@Composable
private fun ProductStepTitle(number: String, title: String) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Surface(shape = CircleShape, color = Color(0xFFE7F5CF), modifier = Modifier.size(34.dp)) {
            Box(contentAlignment = Alignment.Center) { Text(number, color = Color(0xFF14552F), fontWeight = FontWeight.Bold) }
        }
        Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = Ink)
    }
}

@Composable
private fun ProductPageHeader(onBack: () -> Unit) {
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Surface(Modifier.size(46.dp).clickable(onClick = onBack), shape = RoundedCornerShape(16.dp), color = Color.White, shadowElevation = 3.dp) {
            Box(contentAlignment = Alignment.Center) { Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = DeepGreen) }
        }
        Box(Modifier.size(42.dp), contentAlignment = Alignment.Center) {
            Icon(Icons.Default.Spa, contentDescription = null, tint = Color(0xFF398E13), modifier = Modifier.size(41.dp))
            Icon(Icons.Default.Tune, contentDescription = null, tint = Color.White, modifier = Modifier.size(18.dp))
        }
        Column(Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Repair", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Black, color = DeepGreen)
                Text("Wise", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Black, color = Color(0xFF398E13))
            }
            Text("SMARTER REPAIR DECISIONS", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = Ink, maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
        Surface(shape = RoundedCornerShape(14.dp), color = Color(0xFFF2F7ED), modifier = Modifier.size(40.dp)) {
            Box(contentAlignment = Alignment.Center) {
                Icon(Icons.Default.NotificationsNone, contentDescription = null, tint = DeepGreen)
                Surface(Modifier.align(Alignment.TopEnd).padding(7.dp).size(7.dp), shape = CircleShape, color = Color(0xFF398E13)) {}
            }
        }
        Surface(shape = RoundedCornerShape(14.dp), color = Color(0xFFF2F7ED), modifier = Modifier.size(40.dp)) {
            Box(contentAlignment = Alignment.Center) { Icon(Icons.Default.Menu, contentDescription = null, tint = DeepGreen) }
        }
    }
}

@Composable
private fun AssessmentProgress(active: Int) {
    val labels = listOf("Device", "Photo & Symptoms", "Analysis", "Result")
    Box(Modifier.fillMaxWidth().height(82.dp)) {
        Canvas(Modifier.fillMaxWidth().height(46.dp)) {
            val centers = listOf(0.125f, 0.375f, 0.625f, 0.875f)
            centers.zipWithNext().forEachIndexed { index, (start, end) ->
                drawLine(
                    color = if (index + 1 < active) Color(0xFF178126) else Color(0xFFB9C1BC),
                    start = Offset(size.width * start, size.height * 0.5f),
                    end = Offset(size.width * end, size.height * 0.5f),
                    strokeWidth = 1.5.dp.toPx(),
                )
            }
        }
        Row(Modifier.fillMaxWidth()) {
            labels.forEachIndexed { index, label ->
                val step = index + 1
                Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(5.dp)) {
                    Surface(
                        shape = CircleShape,
                        color = if (step <= active) Color(0xFF39A714) else Color.White,
                        border = if (step > active) BorderStroke(1.dp, Color(0xFFBCC4BF)) else null,
                        modifier = Modifier.size(46.dp),
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(if (step < active) "✓" else "$step", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = if (step <= active) Color.White else Muted)
                        }
                    }
                    Text(label, style = MaterialTheme.typography.labelMedium, color = if (step <= active) Color(0xFF18762A) else Muted, fontWeight = if (step == active) FontWeight.Bold else FontWeight.Normal, maxLines = 2, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
                }
            }
        }
    }
}

@Composable
private fun ProductCategoryCard(label: String, selected: Boolean, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val container by animateColorAsState(
        targetValue = if (selected) SoftMint else Color.White,
        animationSpec = tween(220),
        label = "category container",
    )
    val border by animateColorAsState(
        targetValue = if (selected) AppGreen else MaterialTheme.colorScheme.outline,
        animationSpec = tween(220),
        label = "category border",
    )
    Surface(
        modifier = modifier.height(112.dp).clickable(onClick = onClick).animateContentSize(),
        shape = RoundedCornerShape(22.dp),
        color = container,
        border = BorderStroke(if (selected) 1.5.dp else 1.dp, border),
        shadowElevation = if (selected) 2.dp else 0.dp,
    ) {
        Column(
            modifier = Modifier.fillMaxSize().padding(horizontal = 14.dp, vertical = 10.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceBetween,
        ) {
            Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                Icon(
                    if (label == "Tablet") Icons.Default.TabletMac else Icons.Default.Smartphone,
                    contentDescription = null,
                    tint = if (selected) Color(0xFF1B5838) else Color(0xFF53615C),
                    modifier = Modifier.height(60.dp).width(54.dp),
                )
                if (selected) {
                    Surface(Modifier.align(Alignment.TopEnd).size(25.dp), shape = CircleShape, color = Color(0xFF15942C)) {
                        Box(contentAlignment = Alignment.Center) { Icon(Icons.Default.CheckCircle, contentDescription = "Selected", tint = Color.White, modifier = Modifier.size(18.dp)) }
                    }
                }
            }
            Text(label, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = Ink)
        }
    }
}

@Composable
private fun ProductResultRow(product: ProductSummary, onClick: () -> Unit) {
    Surface(
        modifier = Modifier.fillMaxWidth().clickable(onClick = onClick),
        shape = RoundedCornerShape(15.dp),
        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 11.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Surface(shape = RoundedCornerShape(12.dp), color = SoftMint, modifier = Modifier.size(38.dp)) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(Icons.Default.DevicesOther, contentDescription = null, tint = AppGreen, modifier = Modifier.size(21.dp))
                }
            }
            Text(
                "${product.brand} · ${product.modelName}",
                modifier = Modifier.weight(1f),
                style = MaterialTheme.typography.bodyMedium,
                fontWeight = FontWeight.Medium,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Icon(Icons.Default.CheckCircle, contentDescription = "Select this model", tint = AppGreen)
        }
    }
}

@Composable
private fun DetailsScreen(state: AssessmentUiState, viewModel: AssessmentViewModel, onBack: () -> Unit, onContinue: () -> Unit) {
    val context = LocalContext.current
    val photoPicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia(),
        onResult = viewModel::setImage,
    )
    var pendingCameraUri by remember { mutableStateOf<Uri?>(null) }
    val cameraCapture = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.TakePicture(),
        onResult = { captured ->
            val uri = pendingCameraUri
            if (captured && uri != null) {
                viewModel.setImage(uri)
            } else if (uri != null) {
                runCatching { context.contentResolver.delete(uri, null, null) }
            }
            pendingCameraUri = null
        },
    )
    val symptomChoices = listOf(
        Triple("screen_cracked", "Cracked Screen", Icons.Default.Smartphone),
        Triple("poor_battery_life", "Battery Drains Fast", Icons.Default.BatteryAlert),
        Triple("overheating", "Overheating", Icons.Default.DeviceThermostat),
        Triple("charging_problem", "Charging Issue", Icons.Default.FlashOn),
        Triple("speaker_issue", "Sound Problem", Icons.Default.VolumeUp),
        Triple("other", "Other (Specify)", Icons.Default.MoreHoriz),
    )

    Column(
        Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 16.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(11.dp),
    ) {
        ProductPageHeader(onBack)
        Text("Photo & Symptoms", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.Bold, color = DeepGreen)
        Text("Upload a clear photo and tell us what’s wrong with your device.", style = MaterialTheme.typography.bodyLarge, color = Muted)
        AssessmentProgress(active = 2)

        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(27.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White),
            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        ) {
            Column(
                Modifier.fillMaxWidth().padding(15.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                ProductStepTitle("1", "Upload Device Photo")
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                    Surface(
                        modifier = Modifier.weight(1.35f).height(170.dp).clickable {
                            photoPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
                        },
                        shape = RoundedCornerShape(20.dp),
                        color = Color(0xFFFBFDF9),
                        border = BorderStroke(1.dp, Color(0xFF9BCF90)),
                    ) {
                        Column(Modifier.fillMaxSize().padding(10.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
                            Icon(Icons.Default.AddAPhoto, contentDescription = null, tint = Color(0xFF218335), modifier = Modifier.size(42.dp))
                            Spacer(Modifier.height(6.dp))
                            Text("Choose a clear photo", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
                            Text("from your gallery or files", style = MaterialTheme.typography.labelMedium, color = Muted, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
                            Spacer(Modifier.height(8.dp))
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                OutlinedButton(
                                    onClick = { photoPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                                    modifier = Modifier.weight(1f).height(38.dp),
                                    contentPadding = PaddingValues(horizontal = 6.dp, vertical = 0.dp),
                                ) {
                                    Icon(Icons.Default.AddAPhoto, contentDescription = "Choose photo from gallery", modifier = Modifier.size(16.dp))
                                    Spacer(Modifier.width(4.dp))
                                    Text("Gallery", style = MaterialTheme.typography.labelSmall, maxLines = 1)
                                }
                                OutlinedButton(
                                    onClick = {
                                        runCatching {
                                            val directory = File(context.cacheDir, "camera_photos").apply { mkdirs() }
                                            val photoFile = File.createTempFile("repairwise_", ".jpg", directory)
                                            FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", photoFile)
                                        }.onSuccess { uri ->
                                            pendingCameraUri = uri
                                            runCatching { cameraCapture.launch(uri) }.onFailure { error ->
                                                pendingCameraUri = null
                                                runCatching { context.contentResolver.delete(uri, null, null) }
                                                viewModel.showError(error.message ?: "Could not open the camera.")
                                            }
                                        }.onFailure { error ->
                                            viewModel.showError(error.message ?: "Could not open the camera.")
                                        }
                                    },
                                    modifier = Modifier.weight(1f).height(38.dp),
                                    contentPadding = PaddingValues(horizontal = 6.dp, vertical = 0.dp),
                                ) {
                                    Icon(Icons.Default.CameraAlt, contentDescription = "Take photo with camera", modifier = Modifier.size(16.dp))
                                    Spacer(Modifier.width(4.dp))
                                    Text("Camera", style = MaterialTheme.typography.labelSmall, maxLines = 1)
                                }
                            }
                        }
                    }
                    Surface(shape = RoundedCornerShape(20.dp), color = PaleMint, modifier = Modifier.weight(0.95f).height(170.dp)) {
                        Box {
                            if (state.imageUri != null) {
                                coil3.compose.AsyncImage(
                                    model = state.imageUri,
                                    contentDescription = "Selected device photo",
                                    modifier = Modifier.fillMaxSize().clip(RoundedCornerShape(20.dp)),
                                    contentScale = ContentScale.Crop,
                                )
                                Surface(Modifier.align(Alignment.TopEnd).padding(6.dp).size(31.dp).clickable { viewModel.setImage(null) }, shape = CircleShape, color = Color.White) {
                                    Box(contentAlignment = Alignment.Center) { Icon(Icons.Default.Close, contentDescription = "Remove photo", tint = DeepGreen, modifier = Modifier.size(18.dp)) }
                                }
                                Surface(Modifier.align(Alignment.BottomCenter).fillMaxWidth(), shape = RoundedCornerShape(bottomStart = 20.dp, bottomEnd = 20.dp), color = Color(0xFFEAF6DF).copy(alpha = 0.96f)) {
                                    Row(Modifier.padding(vertical = 8.dp), horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
                                        Icon(Icons.Default.Check, contentDescription = null, tint = Color(0xFF198238), modifier = Modifier.size(18.dp))
                                        Spacer(Modifier.width(5.dp))
                                        Text("Photo Added", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.SemiBold, color = DeepGreen)
                                    }
                                }
                            } else {
                                Column(Modifier.align(Alignment.Center).padding(8.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(7.dp)) {
                                    Icon(Icons.Default.DevicesOther, contentDescription = null, tint = Color(0xFF71A766), modifier = Modifier.size(34.dp))
                                    Text("Photo preview", style = MaterialTheme.typography.labelMedium, color = Muted, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
                                }
                            }
                        }
                    }
                }
            }
        }

        Card(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(27.dp), colors = CardDefaults.cardColors(containerColor = Color.White), elevation = CardDefaults.cardElevation(2.dp)) {
            Column(Modifier.fillMaxWidth().padding(15.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                val allSymptomsSelected = state.symptoms.containsAll(symptomChoices.map { it.first })
                ProductStepTitle("2", "Select Observed Symptoms")
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                    TextButton(
                        onClick = {
                            viewModel.setSymptoms(
                                if (allSymptomsSelected) emptySet() else symptomChoices.map { it.first }.toSet(),
                            )
                        },
                        contentPadding = PaddingValues(horizontal = 6.dp, vertical = 4.dp),
                    ) {
                        Text(if (allSymptomsSelected) "Clear all" else "Select all", maxLines = 1)
                    }
                }
                symptomChoices.chunked(3).forEach { rowChoices ->
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        rowChoices.forEach { (code, label, icon) ->
                            SymptomCard(label, code in state.symptoms, icon, Modifier.weight(1f)) { viewModel.toggleSymptom(code) }
                        }
                    }
                }
            }
        }

        Card(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(27.dp), colors = CardDefaults.cardColors(containerColor = Color.White), elevation = CardDefaults.cardElevation(2.dp)) {
            Column(Modifier.fillMaxWidth().padding(15.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                ProductStepTitle("3", "Additional Details (Optional)")
                OutlinedTextField(
                    value = state.description,
                    onValueChange = viewModel::setDescription,
                    placeholder = { Text("E.g., when did it happen, how severe is it, any other issues…") },
                    modifier = Modifier.fillMaxWidth(),
                    minLines = 3,
                    maxLines = 4,
                    shape = RoundedCornerShape(17.dp),
                    supportingText = { Text("${state.description.length} / 1000", modifier = Modifier.fillMaxWidth(), textAlign = androidx.compose.ui.text.style.TextAlign.End) },
                )
            }
        }
        state.error?.let { ErrorCard(it) }
        PrimaryActionButton(
            label = if (state.isSubmitting) "Preparing your assessment…" else "Next: Analysis",
            onClick = onContinue,
            enabled = !state.isSubmitting,
            loading = state.isSubmitting,
        )
        Spacer(Modifier.height(8.dp))
    }
}

@Composable
private fun SymptomCard(label: String, selected: Boolean, icon: androidx.compose.ui.graphics.vector.ImageVector, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val container by animateColorAsState(
        targetValue = if (selected) SoftMint else Color.White,
        animationSpec = tween(180),
        label = "symptom container",
    )
    val border by animateColorAsState(
        targetValue = if (selected) AppGreen else MaterialTheme.colorScheme.outline,
        animationSpec = tween(180),
        label = "symptom border",
    )
    Surface(
        modifier = modifier.height(84.dp).clickable(onClick = onClick).animateContentSize(),
        shape = RoundedCornerShape(17.dp),
        color = container,
        border = BorderStroke(if (selected) 1.5.dp else 1.dp, border),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 4.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            Surface(shape = RoundedCornerShape(5.dp), color = if (selected) Color(0xFF198A31) else Color.White, border = if (selected) null else BorderStroke(1.5.dp, Color(0xFFBEC7C1)), modifier = Modifier.size(18.dp)) {
                Box(contentAlignment = Alignment.Center) { if (selected) Icon(Icons.Default.Check, contentDescription = "Selected", tint = Color.White, modifier = Modifier.size(15.dp)) }
            }
            Icon(icon, contentDescription = null, tint = if (selected) Color(0xFF175B35) else Ink, modifier = Modifier.size(18.dp))
            Text(
                label,
                modifier = Modifier.weight(1f),
                style = MaterialTheme.typography.labelSmall,
                fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Normal,
                maxLines = 3,
                textAlign = androidx.compose.ui.text.style.TextAlign.Center,
            )
        }
    }
}

@Composable
private fun LoadingScreen() {
    Column(
        Modifier.fillMaxSize().padding(horizontal = 28.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Surface(shape = RoundedCornerShape(28.dp), color = SoftMint, modifier = Modifier.size(84.dp)) {
            Box(contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = AppGreen, strokeWidth = 3.dp, modifier = Modifier.size(42.dp))
                Icon(Icons.Default.Tune, contentDescription = null, tint = AppGreen, modifier = Modifier.size(19.dp))
            }
        }
        Spacer(Modifier.height(23.dp))
        Text("Putting the pieces together", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold, color = Ink)
        Spacer(Modifier.height(8.dp))
        Text("We’re checking the information you shared.", style = MaterialTheme.typography.bodyMedium, color = Muted)
        Spacer(Modifier.height(25.dp))
        LinearProgressIndicator(
            modifier = Modifier.fillMaxWidth().height(6.dp).clip(CircleShape),
            color = AppGreen,
            trackColor = SoftMint,
        )
        Spacer(Modifier.height(14.dp))
        AnimatedVisibility(visible = true, enter = fadeIn(tween(360))) {
            Text(
                "Image findings  ·  Product evidence  ·  Cost guidance",
                style = MaterialTheme.typography.labelMedium,
                color = Muted,
            )
        }
    }
}

@Composable
private fun ResultScreen(response: AssessmentResponse, imageUri: Uri?, onBack: () -> Unit, onRestart: () -> Unit) {
    val repairability = response.repairability
    val economics = response.economics
    val visible = response.visibleDamage
    val productName = "${response.product.brand.orEmpty()} ${response.product.modelName.orEmpty()}"
        .trim()
        .ifBlank { response.product.category.replaceFirstChar { it.uppercase() } }
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var saveStatus by remember { mutableStateOf<String?>(null) }
    val saveLauncher = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("text/plain")) { uri ->
        if (uri != null) {
            scope.launch {
                val result = runCatching {
                    withContext(Dispatchers.IO) {
                        context.contentResolver.openOutputStream(uri)?.use { stream ->
                            stream.write(formatAssessmentForExport(response).toByteArray(Charsets.UTF_8))
                        } ?: error("Unable to open the selected file")
                    }
                }
                saveStatus = if (result.isSuccess) "Result saved." else "Could not save the result. Try another location."
            }
        }
    }

    Box(Modifier.fillMaxSize()) {
        Canvas(Modifier.fillMaxSize()) {
            drawRotate(-34f, pivot = Offset(size.width * 0.92f, size.height * 0.12f)) {
                drawOval(Color(0xFF73B842).copy(alpha = 0.10f), Offset(size.width * 0.82f, size.height * 0.035f), Size(size.width * 0.28f, size.height * 0.045f))
                drawOval(Color(0xFF4A9F28).copy(alpha = 0.08f), Offset(size.width * 0.78f, size.height * 0.075f), Size(size.width * 0.30f, size.height * 0.05f))
            }
        }
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 16.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            ProductPageHeader(onBack)
            Text("Assessment Result", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.Bold, color = DeepGreen)
            Text("Here’s the analysis for your device.", style = MaterialTheme.typography.bodyLarge, color = Muted)
            AssessmentProgress(active = 4)

        ResultProductCard(productName, response, imageUri)

        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.Top) {
            RepairabilitySummaryCard(repairability, Modifier.weight(1f))
            RepairDecisionSummaryCard(economics, Modifier.weight(1f))
        }

        SustainabilitySummaryCard(response.sustainability)
        RepairabilityFactorsCard(repairability.dimensions)

        ResultCard("Visible image findings", "Returned by the image analysis", Icons.Default.AddAPhoto, visible.status.replace('_', ' ').uppercase()) {
            Text(visible.interpretation, style = MaterialTheme.typography.bodyMedium, color = Ink)
            visible.detections.forEach { detection ->
                DataRow(detection.className.replace('_', ' ').replaceFirstChar { it.uppercase() }, "${(detection.confidence * 100).toInt()}% confidence")
            }
            Text("Model: ${visible.model ?: "not configured"}", style = MaterialTheme.typography.bodySmall, color = Muted)
        }

        if (repairability.evidence.isNotEmpty()) {
            ResultCard("Evidence for this assessment", "Source details from the API response", Icons.Default.Info) {
                repairability.evidence.forEach { item ->
                    Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        Text("${item.dimension.replace('_', ' ').replaceFirstChar { it.uppercase() }} · ${item.claim}", style = MaterialTheme.typography.bodySmall, color = Ink)
                        Text(
                            "${item.sourceNameOrUrl()} · source date ${item.sourceDate ?: "unavailable"} · checked ${item.checkedAt ?: "unavailable"} · ${item.confidence} confidence · ${item.evidenceType.replace('_', ' ')}",
                            style = MaterialTheme.typography.labelSmall,
                            color = Muted,
                        )
                    }
                }
            }
        }

        NoticeCard(response.disclaimer, Icons.Default.Info)
        saveStatus?.let { Text(it, style = MaterialTheme.typography.bodySmall, color = AppGreen, modifier = Modifier.fillMaxWidth(), textAlign = androidx.compose.ui.text.style.TextAlign.Center) }
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
            OutlinedButton(
                onClick = { saveLauncher.launch("RepairWise-${response.assessmentId.take(8)}.txt") },
                modifier = Modifier.weight(1f).height(56.dp),
                shape = RoundedCornerShape(32.dp),
            ) {
                Icon(Icons.Default.FileDownload, contentDescription = null)
                Spacer(Modifier.width(7.dp))
                Text("Save Result", fontWeight = FontWeight.SemiBold)
            }
            Button(
                onClick = onRestart,
                modifier = Modifier.weight(1.25f).height(56.dp),
                shape = RoundedCornerShape(32.dp),
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF075536), contentColor = Color.White),
            ) {
                Icon(Icons.Default.Replay, contentDescription = null)
                Spacer(Modifier.width(7.dp))
                Text("New Assessment", fontWeight = FontWeight.SemiBold)
            }
        }
            Spacer(Modifier.height(8.dp))
        }
    }
}

private fun formatAssessmentForExport(response: AssessmentResponse): String = buildString {
    appendLine("RepairWise Assessment")
    appendLine("Assessment ID: ${response.assessmentId}")
    appendLine("Device: ${response.product.brand.orEmpty()} ${response.product.modelName.orEmpty()}".trim())
    appendLine("Category: ${response.product.category}")
    appendLine("Purchase year: ${response.product.purchaseYear ?: "Not available"}")
    appendLine("Repairability score (out of 5): ${response.repairability.score5 ?: "Not available"}")
    appendLine("Repairability score (out of 100): ${response.repairability.score100 ?: "Not available"}")
    response.repairability.dimensions.forEach { (name, score) -> appendLine("Factor $name: ${score ?: "Unknown"}") }
    response.repairability.evidence.forEach { item -> appendLine("Evidence ${item.dimension}: ${item.claim} (${item.sourceUrl})") }
    appendLine("Recommendation: ${response.economics.recommendation}")
    appendLine("Estimated repair cost (INR): ${response.economics.estimatedRepairCostInr ?: "Not available"}")
    appendLine("Estimated replacement cost (INR): ${response.economics.estimatedReplacementCostInr ?: "Not available"}")
    appendLine("Repair cost ratio: ${response.economics.repairCostRatio ?: "Not available"}")
    appendLine("Visible damage status: ${response.visibleDamage.status}")
    appendLine("Visible damage interpretation: ${response.visibleDamage.interpretation}")
    response.visibleDamage.detections.forEach { detection -> appendLine("Finding ${detection.className}: ${detection.confidence} confidence") }
    appendLine("Potential device mass avoided (kg): ${response.sustainability.potentialDeviceMassAvoidedKg ?: "Not available"}")
    appendLine("Potential replacement avoided: ${response.sustainability.potentialReplacementAvoided ?: "Not available"}")
    appendLine("Sustainability calculation status: ${response.sustainability.calculationStatus}")
    appendLine("Assumption: ${response.sustainability.assumption}")
    appendLine("Disclaimer: ${response.disclaimer}")
}

private fun com.repairwise.app.data.remote.dto.EvidenceDto.sourceNameOrUrl(): String = sourceUrl

@Composable
private fun ResultProductCard(productName: String, response: AssessmentResponse, imageUri: Uri?) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(25.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
    ) {
        Row(Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Surface(shape = RoundedCornerShape(17.dp), color = PaleMint, modifier = Modifier.size(width = 70.dp, height = 88.dp)) {
                Box(contentAlignment = Alignment.Center) {
                    if (imageUri != null) {
                        coil3.compose.AsyncImage(model = imageUri, contentDescription = "Assessment device photo", modifier = Modifier.fillMaxSize().clip(RoundedCornerShape(17.dp)))
                    } else Icon(Icons.Default.DevicesOther, contentDescription = null, tint = AppGreen, modifier = Modifier.size(36.dp))
                }
            }
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                Text(productName, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = Ink, maxLines = 2, overflow = TextOverflow.Ellipsis)
                Text(
                    listOfNotNull(
                        response.product.category.replaceFirstChar { it.uppercase() },
                        response.product.purchaseYear?.toString(),
                    ).joinToString(" · "),
                    style = MaterialTheme.typography.bodySmall,
                    color = Muted,
                )
                Text("Assessment ${response.assessmentId.take(8)}", style = MaterialTheme.typography.labelSmall, color = Muted)
            }
            Surface(shape = RoundedCornerShape(18.dp), color = Color(0xFFF0F8E9), modifier = Modifier.width(112.dp)) {
                Column(Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("Visible issue", style = MaterialTheme.typography.labelMedium, color = Color(0xFF225C24), fontWeight = FontWeight.Bold)
                    Text(response.visibleDamage.status.replace('_', ' '), style = MaterialTheme.typography.labelSmall, color = Color(0xFF225C24), fontWeight = FontWeight.SemiBold, maxLines = 2, overflow = TextOverflow.Ellipsis)
                    Text(response.visibleDamage.interpretation, style = MaterialTheme.typography.labelSmall, color = Ink, maxLines = 3, overflow = TextOverflow.Ellipsis)
                }
            }
        }
    }
}

@Composable
private fun RepairabilitySummaryCard(data: com.repairwise.app.data.remote.dto.RepairabilityDto, modifier: Modifier = Modifier) {
    val maximum = if (data.score5 != null) 5.0 else 100.0
    val value = data.score5 ?: data.score100
    val progress by animateFloatAsState(
        targetValue = ((value ?: 0.0) / maximum).toFloat().coerceIn(0f, 1f),
        animationSpec = tween(750, easing = FastOutSlowInEasing),
        label = "repairability gauge",
    )
    Card(modifier = modifier, shape = RoundedCornerShape(24.dp), colors = CardDefaults.cardColors(containerColor = Color.White), elevation = CardDefaults.cardElevation(2.dp)) {
        Column(Modifier.fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Icon(Icons.Default.BarChart, contentDescription = null, tint = Color(0xFF238329), modifier = Modifier.size(22.dp))
                Text("Product Repairability Index", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold, color = Ink, maxLines = 2)
            }
            Box(Modifier.fillMaxWidth().height(92.dp), contentAlignment = Alignment.Center) {
                Canvas(Modifier.fillMaxSize().padding(horizontal = 8.dp, vertical = 2.dp)) {
                    val stroke = Stroke(width = 13.dp.toPx(), cap = StrokeCap.Round)
                    drawArc(Color(0xFFE7EBE8), 180f, 180f, false, style = stroke)
                    drawArc(Color(0xFF35A917), 180f, 180f * progress, false, style = stroke)
                }
                Text(
                    when {
                        data.score5 != null -> String.format(Locale.US, "%.1f / 5", data.score5)
                        data.score100 != null -> String.format(Locale.US, "%.0f / 100", data.score100)
                        else -> "Unavailable"
                    },
                    modifier = Modifier.align(Alignment.BottomCenter).padding(bottom = 1.dp),
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.Bold,
                    color = DeepGreen,
                )
            }
            StatusPill(data.frameworkLabel, SoftMint, AppGreen)
            Text("${data.coverage} · ${data.dataConfidence.replace('_', ' ')} confidence", style = MaterialTheme.typography.labelSmall, color = Muted, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
            Text("Last verified: ${data.lastVerified ?: "date unavailable"}", style = MaterialTheme.typography.labelSmall, color = Muted, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
        }
    }
}

@Composable
private fun RepairDecisionSummaryCard(data: com.repairwise.app.data.remote.dto.EconomicsDto, modifier: Modifier = Modifier) {
    Card(modifier = modifier, shape = RoundedCornerShape(24.dp), colors = CardDefaults.cardColors(containerColor = Color.White), elevation = CardDefaults.cardElevation(2.dp)) {
        Column(Modifier.fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Icon(Icons.Default.Balance, contentDescription = null, tint = Color(0xFF238329), modifier = Modifier.size(22.dp))
                Text("Repair vs Replace", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold, color = Ink, maxLines = 2)
            }
            Surface(shape = RoundedCornerShape(16.dp), color = Color(0xFFEAF7DF), modifier = Modifier.fillMaxWidth()) {
                Column(Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text("Recommendation", style = MaterialTheme.typography.labelMedium, color = DeepGreen)
                    Text(data.recommendation.replace('_', ' ').replaceFirstChar { it.uppercase() }.ifBlank { "Not available" }, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, color = Color(0xFF18752B), maxLines = 2)
                }
            }
            CompactDataRow("Repair", formatInr(data.estimatedRepairCostInr))
            CompactDataRow("Replace", formatInr(data.estimatedReplacementCostInr))
            CompactDataRow("Cost ratio", data.repairCostRatio?.let { String.format(Locale.US, "%.0f%%", it * 100) } ?: "Not available")
            Text(data.explanation, style = MaterialTheme.typography.labelSmall, color = Muted, maxLines = 3, overflow = TextOverflow.Ellipsis)
            data.repairCostSource?.let { Text("Repair source: ${it.sourceName ?: it.sourceUrl} · ${it.region ?: "region unavailable"} · ${it.observedAt}", style = MaterialTheme.typography.labelSmall, color = Muted, maxLines = 2, overflow = TextOverflow.Ellipsis) }
            data.replacementPriceSource?.let { Text("Replacement source: ${it.sourceName ?: it.sourceUrl} · ${it.region ?: "region unavailable"} · ${it.observedAt}", style = MaterialTheme.typography.labelSmall, color = Muted, maxLines = 2, overflow = TextOverflow.Ellipsis) }
        }
    }
}

@Composable
private fun CompactDataRow(label: String, value: String) {
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
        Text(label, style = MaterialTheme.typography.labelSmall, color = Muted)
        Text(value, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = Ink, maxLines = 1)
    }
}

private fun formatInr(amount: Double?): String = amount?.let {
    "₹${NumberFormat.getNumberInstance(Locale("en", "IN")).format(it)}"
} ?: "Not available"

@Composable
private fun SustainabilitySummaryCard(data: com.repairwise.app.data.remote.dto.SustainabilityDto) {
    Surface(Modifier.fillMaxWidth(), shape = RoundedCornerShape(24.dp), color = Color(0xFFEFF7E9), shadowElevation = 1.dp) {
        Column(Modifier.padding(15.dp), verticalArrangement = Arrangement.spacedBy(9.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(Icons.Default.Spa, contentDescription = null, tint = Color(0xFF27852C), modifier = Modifier.size(25.dp))
                Text("Sustainability Impact", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, color = Ink)
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SustainabilityMetric("Potential device mass avoided", data.potentialDeviceMassAvoidedKg?.let { String.format(Locale.US, "%.2f kg", it) } ?: "Not available", Modifier.weight(1f))
                SustainabilityMetric("Replacement avoided", data.potentialReplacementAvoided?.let { if (it) "Yes" else "No" } ?: "Not available", Modifier.weight(1f))
            }
            Text("${data.calculationStatus.replace('_', ' ')} · ${data.assumption}", style = MaterialTheme.typography.bodySmall, color = Muted)
        }
    }
}

@Composable
private fun SustainabilityMetric(title: String, value: String, modifier: Modifier = Modifier) {
    Column(modifier, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(value, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, color = DeepGreen, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
        Text(title, style = MaterialTheme.typography.labelMedium, color = Muted, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
    }
}

@Composable
private fun RepairabilityFactorsCard(dimensions: Map<String, Int?>) {
    ResultCard("Key Factors for Repairability", "Available product evidence", Icons.Default.Tune) {
        if (dimensions.isEmpty()) {
            Text("No factor scores were returned for this device.", style = MaterialTheme.typography.bodySmall, color = Muted)
        } else {
            Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                dimensions.forEach { (dimension, value) ->
                    Surface(shape = RoundedCornerShape(17.dp), color = Color(0xFFF5F7F3), modifier = Modifier.width(92.dp)) {
                        Column(Modifier.padding(9.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(7.dp)) {
                            Icon(Icons.Default.Tune, contentDescription = null, tint = DeepGreen, modifier = Modifier.size(24.dp))
                            Text(dimension.replace('_', ' '), style = MaterialTheme.typography.labelMedium, color = Ink, textAlign = androidx.compose.ui.text.style.TextAlign.Center, maxLines = 2, overflow = TextOverflow.Ellipsis)
                            StatusPill(value?.let { "$it/5" } ?: "Unknown", if (value == null) Color(0xFFEEF1EE) else Color(0xFFE5F5D7), if (value == null) Muted else DeepGreen)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ResultCard(
    title: String,
    subtitle: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    trailing: String? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    Card(
        modifier = Modifier.fillMaxWidth().animateContentSize(),
        shape = RoundedCornerShape(23.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Column(Modifier.fillMaxWidth().padding(17.dp), verticalArrangement = Arrangement.spacedBy(11.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Surface(shape = RoundedCornerShape(13.dp), color = SoftMint, modifier = Modifier.size(42.dp)) {
                    Box(contentAlignment = Alignment.Center) { Icon(icon, contentDescription = null, tint = AppGreen) }
                }
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(1.dp)) {
                    Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                    Text(subtitle, style = MaterialTheme.typography.labelSmall, color = Muted)
                }
                trailing?.let { StatusPill(it, PaleMint, Muted) }
            }
            content()
        }
    }
}

@Composable
private fun DataRow(label: String, value: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Text(label, style = MaterialTheme.typography.bodySmall, color = Muted)
        Text(value, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold, color = Ink)
    }
}

@Composable
private fun StatusPill(text: String, background: Color, foreground: Color) {
    Surface(shape = CircleShape, color = background, contentColor = foreground) {
        Text(
            text,
            modifier = Modifier.padding(horizontal = 9.dp, vertical = 6.dp),
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.Bold,
            maxLines = 1,
        )
    }
}

@Composable
private fun FlowStepHeader(step: String, title: String, subtitle: String, progress: Float) {
    Column(verticalArrangement = Arrangement.spacedBy(9.dp)) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Text("DEVICE ASSESSMENT", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = AppGreen)
            Text("$step  /  02", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = Muted)
        }
        LinearProgressIndicator(
            progress = { progress },
            modifier = Modifier.fillMaxWidth().height(5.dp).clip(CircleShape),
            color = AppGreen,
            trackColor = SoftMint,
        )
        Text(title, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold, color = Ink)
        Text(subtitle, style = MaterialTheme.typography.bodyMedium, color = Muted)
    }
}

@Composable
private fun PrimaryActionButton(
    label: String,
    onClick: () -> Unit,
    enabled: Boolean = true,
    loading: Boolean = false,
) {
    Button(
        onClick = onClick,
        enabled = enabled,
        modifier = Modifier.fillMaxWidth().height(56.dp).animateContentSize(),
        shape = RoundedCornerShape(18.dp),
        contentPadding = PaddingValues(horizontal = 20.dp),
        colors = ButtonDefaults.buttonColors(containerColor = AppGreen, contentColor = Color.White),
    ) {
        if (loading) {
            CircularProgressIndicator(modifier = Modifier.size(19.dp), strokeWidth = 2.dp, color = Color.White)
            Spacer(Modifier.width(10.dp))
        }
        Text(label, fontWeight = FontWeight.SemiBold)
        Spacer(Modifier.weight(1f))
        Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null)
    }
}

@Composable
private fun InlineHint(text: String, icon: androidx.compose.ui.graphics.vector.ImageVector) {
    Surface(shape = RoundedCornerShape(15.dp), color = PaleMint) {
        Row(
            Modifier.fillMaxWidth().padding(11.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.Top,
        ) {
            Icon(icon, contentDescription = null, tint = AppGreen, modifier = Modifier.size(17.dp))
            Text(text, style = MaterialTheme.typography.bodySmall, color = Muted)
        }
    }
}

@Composable
private fun NoticeCard(text: String, icon: androidx.compose.ui.graphics.vector.ImageVector) {
    Surface(shape = RoundedCornerShape(18.dp), color = MaterialTheme.colorScheme.surfaceVariant) {
        Row(
            Modifier.fillMaxWidth().padding(14.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.Top,
        ) {
            Icon(icon, contentDescription = null, tint = AppGreen)
            Text(text, style = MaterialTheme.typography.bodySmall, color = Muted)
        }
    }
}

@Composable
private fun ErrorCard(message: String) {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        color = MaterialTheme.colorScheme.error.copy(alpha = 0.08f),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.error.copy(alpha = 0.15f)),
    ) {
        Row(
            Modifier.padding(12.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(Icons.Default.ErrorOutline, contentDescription = null, tint = MaterialTheme.colorScheme.error)
            Text(message, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
        }
    }
}

