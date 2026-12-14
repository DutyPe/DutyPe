package com.example.dutype.components

import android.content.Intent
import android.net.Uri
import android.widget.Toast
import androidx.compose.animation.*
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import coil.compose.AsyncImage
import coil.request.ImageRequest
import androidx.hilt.navigation.compose.hiltViewModel
import com.example.dutype.models.PromoShowcase
import com.example.dutype.models.PromoShowcaseButton
import com.example.dutype.viewmodels.PromoShowcaseViewModel
import kotlinx.coroutines.launch
import com.airbnb.lottie.compose.LottieAnimation
import com.airbnb.lottie.compose.LottieCompositionSpec
import com.airbnb.lottie.compose.LottieConstants
import com.airbnb.lottie.compose.animateLottieCompositionAsState
import com.airbnb.lottie.compose.rememberLottieComposition

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PromoShowcaseScreen(
    showcaseId: String,
    navController: NavController,
    viewModel: PromoShowcaseViewModel = hiltViewModel()
) {
    val context = LocalContext.current
    val clipboardManager = LocalClipboardManager.current
    val scope = rememberCoroutineScope()
    var showcase by remember { mutableStateOf<PromoShowcase?>(null) }
    var loading by remember { mutableStateOf(true) }
    var error by remember { mutableStateOf<String?>(null) }

    val isHungrContext = remember(showcaseId, showcase) {
        showcaseId.contains("hungr", ignoreCase = true) ||
            showcaseId.equals("active_campaign", ignoreCase = true) ||
            showcaseId.equals("dynamic_campaign", ignoreCase = true) ||
            (showcase?.title?.contains("hungr", ignoreCase = true) == true) ||
            (showcase?.actionButtons?.any {
                it.actionUrl.contains("hungr", ignoreCase = true) ||
                    it.actionUrl.contains("com.hungr.app", ignoreCase = true)
            } == true)
    }

    // Exact Hungr palette from Hungr app_colors.dart ("Morning Porcelain & Crimson")
    val hungrWarmCream = Color(0xFFFFF9F0)
    val hungrPureWhite = Color(0xFFFFFFFF)
    val hungrWarmPeachTint = Color(0xFFFFF2E0)
    val hungrWarmBorder = Color(0xFFEFE3D4)
    val hungrRoyalMaroon = Color(0xFF9E1022)
    val hungrRoyalMaroonDark = Color(0xFF730916)
    val hungrTurmericGold = Color(0xFFF5A623)
    val hungrSoftCrimsonSurface = Color(0xFFFCE8EA)
    val hungrSoftCrimsonBorder = Color(0xFFF3C6CB)
    val hungrLeafGreen = Color(0xFF2E8B57)
    val hungrLeafGreenSurface = Color(0xFFEAF7EF)
    val hungrTextPrimary = Color(0xFF3A0C0E)
    val hungrTextSecondary = Color(0xFF73534E)
    val hungrTextBody = Color(0xFF4F2B28)

    val handleBack = {
        val popped = navController.popBackStack()
        if (!popped) {
            val componentActivity = context as? androidx.activity.ComponentActivity
            if (componentActivity != null) {
                componentActivity.onBackPressedDispatcher.onBackPressed()
            } else {
                (context as? android.app.Activity)?.finish()
            }
        }
    }
    androidx.activity.compose.BackHandler(onBack = handleBack)

    LaunchedEffect(showcaseId) {
        loading = true
        val data = viewModel.getShowcase(showcaseId)
        if (data != null) {
            showcase = data
        } else if (showcaseId.contains("hungr", ignoreCase = true) || showcaseId.equals("active_campaign", ignoreCase = true)) {
            showcase = PromoShowcase(
                id = "hungr",
                categoryBadge = "LIVE NOW",
                title = "Hungr — Breakfast from Local Kitchens",
                tagline = "Hungr is now live! Order fresh morning Idli, Dosa & Vada at exact offline shop prices.",
                aboutDescription = "Pre-order evening between 5 PM – 11 PM from verified local tiffin centers and get batch morning delivery straight to your doorstep with zero extra markup.",
                address = "Khammam & Surrounding Localities",
                rating = "4.9",
                highlights = listOf(
                    "Idli, Dosa, Vada & Juices at exact offline shop rates",
                    "Morning batch delivery straight to your gate by 7:30 AM",
                    "Save big with Single-Day Tiffins & Multi-Day Meal Passes",
                    "100% hygienic local kitchens & Pure Veg options"
                ),
                actionButtons = listOf(
                    PromoShowcaseButton(
                        label = "Install Hungr & Order Now",
                        actionUrl = "https://play.google.com/store/apps/details?id=com.hungr.app",
                        isPrimary = true,
                        icon = "install"
                    )
                ),
                active = true
            )
        } else {
            error = "Showcase not found or currently unavailable"
        }
        loading = false
    }

    val canvasBg = if (isHungrContext) hungrWarmCream else Color(0xFF0F172A)
    val cardBg = if (isHungrContext) hungrPureWhite else Color(0xFF1E293B)
    val cardBorder = if (isHungrContext) hungrWarmBorder else Color(0xFF334155)
    val headingColor = if (isHungrContext) hungrTextPrimary else Color.White
    val subTextColor = if (isHungrContext) hungrTextSecondary else Color(0xFF94A3B8)
    val bodyTextColor = if (isHungrContext) hungrTextBody else Color(0xFFE2E8F0)
    val accentColor = if (isHungrContext) hungrRoyalMaroon else Color(0xFF38BDF8)

    Scaffold(
        modifier = Modifier.fillMaxSize(),
        containerColor = canvasBg,
        bottomBar = {
            val sc = showcase
            if (isHungrContext) {
                val primaryBtn = sc?.actionButtons?.firstOrNull { it.isPrimary } ?: sc?.actionButtons?.firstOrNull()
                val ctaLabel = primaryBtn?.label
                    ?.takeIf { it.isNotBlank() && !it.contains("waitlist", true) && !it.contains("survey", true) }
                    ?: "Install Hungr & Order Now"
                val ctaUrl = primaryBtn?.actionUrl
                    ?.takeIf { it.startsWith("http", true) || it.startsWith("market://", true) }
                    ?: "https://play.google.com/store/apps/details?id=com.hungr.app"

                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    color = hungrPureWhite,
                    border = BorderStroke(1.dp, hungrWarmBorder),
                    shadowElevation = 10.dp
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .navigationBarsPadding()
                            .padding(horizontal = 16.dp, vertical = 14.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(54.dp)
                                .clip(RoundedCornerShape(16.dp))
                                .background(
                                    Brush.horizontalGradient(
                                        listOf(hungrRoyalMaroon, hungrRoyalMaroonDark)
                                    )
                                )
                                .clickable { openHungrPlayStore(context, ctaUrl) }
                                .padding(horizontal = 18.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.Center
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.GetApp,
                                    contentDescription = null,
                                    tint = hungrTurmericGold,
                                    modifier = Modifier.size(22.dp)
                                )
                                Spacer(Modifier.width(10.dp))
                                Text(
                                    text = ctaLabel,
                                    color = Color.White,
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 15.5.sp,
                                    maxLines = 1
                                )
                                Spacer(Modifier.width(10.dp))
                                Box(
                                    modifier = Modifier
                                        .size(26.dp)
                                        .clip(CircleShape)
                                        .background(hungrTurmericGold),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                                        contentDescription = null,
                                        tint = hungrTextPrimary,
                                        modifier = Modifier.size(15.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            } else if (sc != null && sc.actionButtons.isNotEmpty()) {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    color = Color(0xFF1E293B),
                    border = BorderStroke(1.dp, Color(0xFF334155)),
                    shadowElevation = 8.dp
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .navigationBarsPadding()
                            .padding(horizontal = 16.dp, vertical = 12.dp),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        sc.actionButtons.forEach { btn ->
                            Button(
                                onClick = {
                                    handleShowcaseAction(context, btn.actionUrl, navController)
                                },
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(12.dp),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = if (btn.isPrimary) Color(0xFF2563EB) else Color(0xFF334155)
                                )
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Icon(
                                        imageVector = when (btn.icon.lowercase()) {
                                            "call", "phone" -> Icons.Filled.Phone
                                            "whatsapp", "chat" -> Icons.Filled.Chat
                                            "maps", "location", "navigate" -> Icons.Filled.Directions
                                            else -> Icons.Filled.OpenInNew
                                        },
                                        contentDescription = null,
                                        tint = Color.White,
                                        modifier = Modifier.size(16.dp)
                                    )
                                    Spacer(Modifier.width(6.dp))
                                    Text(
                                        text = btn.label,
                                        color = Color.White,
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 13.sp,
                                        maxLines = 1
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    ) { padding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(bottom = padding.calculateBottomPadding())
        ) {
            if (loading) {
                Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = accentColor)
                }
            } else if (showcase == null) {
                Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(
                            text = error ?: "Showcase Unavailable",
                            color = subTextColor,
                            fontSize = 14.sp
                        )
                        Spacer(Modifier.height(12.dp))
                        OutlinedButton(
                            onClick = handleBack,
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = headingColor)
                        ) {
                            Text("Go Back")
                        }
                    }
                }
            } else {
                val sc = showcase!!
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .verticalScroll(rememberScrollState())
                ) {
                    // 1. Hero Image / Lottie Animation Cover
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(280.dp)
                    ) {
                        val isLottie = sc.heroImageUrl.contains(".json", ignoreCase = true) ||
                                sc.videoUrl.contains(".json", ignoreCase = true)
                        if (isLottie) {
                            val lottieUrl = if (sc.heroImageUrl.contains(".json", ignoreCase = true)) sc.heroImageUrl else sc.videoUrl
                            val composition by rememberLottieComposition(LottieCompositionSpec.Url(lottieUrl.trim()))
                            val progress by animateLottieCompositionAsState(
                                composition = composition,
                                iterations = LottieConstants.IterateForever
                            )
                            LottieAnimation(
                                composition = composition,
                                progress = { progress },
                                modifier = Modifier.fillMaxSize()
                            )
                        } else if (sc.heroImageUrl.isNotBlank()) {
                            AsyncImage(
                                model = ImageRequest.Builder(context)
                                    .data(sc.heroImageUrl)
                                    .crossfade(true)
                                    .build(),
                                contentDescription = sc.title,
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.fillMaxSize()
                            )
                        } else {
                            Box(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .background(
                                        Brush.verticalGradient(
                                            if (isHungrContext) listOf(hungrWarmPeachTint, hungrWarmCream)
                                            else listOf(Color(0xFF1E293B), Color(0xFF0F172A))
                                        )
                                    )
                            )
                        }

                        // Gradient vignette over hero image
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .background(
                                    Brush.verticalGradient(
                                        colors = listOf(Color.Transparent, canvasBg),
                                        startY = 180f
                                    )
                                )
                        )

                        // Top bar: back button + share on WhatsApp & directions
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .statusBarsPadding()
                                .padding(horizontal = 16.dp, vertical = 10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(38.dp)
                                    .clip(CircleShape)
                                    .background(Color.Black.copy(alpha = 0.5f))
                                    .clickable(onClick = handleBack),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                                    contentDescription = "Back",
                                    tint = Color.White,
                                    modifier = Modifier.size(20.dp)
                                )
                            }

                            Row(
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                // WhatsApp / Social Share
                                Box(
                                    modifier = Modifier
                                        .size(38.dp)
                                        .clip(CircleShape)
                                        .background(Color.Black.copy(alpha = 0.5f))
                                        .clickable {
                                            runCatching {
                                                val shareText = "Check out ${sc.title} on DutyPe: ${sc.tagline}\n${sc.discountOfferTitle}\nhttps://dutype.in"
                                                val intent = Intent(Intent.ACTION_SEND).apply {
                                                    type = "text/plain"
                                                    putExtra(Intent.EXTRA_TEXT, shareText)
                                                }
                                                context.startActivity(Intent.createChooser(intent, "Share via"))
                                            }
                                        },
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.Share,
                                        contentDescription = "Share",
                                        tint = Color.White,
                                        modifier = Modifier.size(18.dp)
                                    )
                                }

                                if (sc.mapLink.isNotBlank()) {
                                    Surface(
                                        shape = RoundedCornerShape(20.dp),
                                        color = Color.Black.copy(alpha = 0.5f),
                                        modifier = Modifier.clickable {
                                            handleShowcaseAction(context, sc.mapLink, navController)
                                        }
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Icon(
                                                imageVector = Icons.Filled.Directions,
                                                contentDescription = null,
                                                tint = Color(0xFF38BDF8),
                                                modifier = Modifier.size(14.dp)
                                            )
                                            Spacer(Modifier.width(4.dp))
                                            Text(
                                                text = "Directions",
                                                color = Color.White,
                                                fontSize = 11.5.sp,
                                                fontWeight = FontWeight.Bold
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }

                    // 2. Info Card Section
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 16.dp)
                            .offset(y = (-20).dp),
                        verticalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        Surface(
                            shape = RoundedCornerShape(20.dp),
                            color = cardBg,
                            border = BorderStroke(1.dp, cardBorder),
                            shadowElevation = if (isHungrContext) 2.dp else 0.dp
                        ) {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(18.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.Top
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Row(
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                                        ) {
                                            if (isHungrContext) {
                                                Surface(
                                                    shape = RoundedCornerShape(6.dp),
                                                    color = hungrLeafGreenSurface
                                                ) {
                                                    Text(
                                                        text = "LIVE NOW",
                                                        color = hungrLeafGreen,
                                                        fontSize = 10.sp,
                                                        fontWeight = FontWeight.ExtraBold,
                                                        modifier = Modifier.padding(horizontal = 7.dp, vertical = 3.dp)
                                                    )
                                                }
                                            }
                                            if (sc.categoryBadge.isNotBlank()) {
                                                Surface(
                                                    shape = RoundedCornerShape(6.dp),
                                                    color = if (isHungrContext) hungrSoftCrimsonSurface else Color(0xFF0369A1).copy(alpha = 0.3f),
                                                    border = BorderStroke(1.dp, if (isHungrContext) hungrSoftCrimsonBorder else Color(0xFF0284C7))
                                                ) {
                                                    Text(
                                                        text = sc.categoryBadge.uppercase(),
                                                        color = accentColor,
                                                        fontSize = 10.sp,
                                                        fontWeight = FontWeight.Bold,
                                                        modifier = Modifier.padding(horizontal = 7.dp, vertical = 3.dp)
                                                    )
                                                }
                                            }
                                        }
                                        Spacer(Modifier.height(8.dp))

                                        Text(
                                            text = sc.title,
                                            fontWeight = FontWeight.ExtraBold,
                                            fontSize = 21.sp,
                                            lineHeight = 26.sp,
                                            color = if (isHungrContext) hungrRoyalMaroon else headingColor
                                        )
                                        if (isHungrContext) {
                                            Spacer(Modifier.height(6.dp))
                                            Box(
                                                modifier = Modifier
                                                    .width(92.dp)
                                                    .height(3.5.dp)
                                                    .clip(RoundedCornerShape(4.dp))
                                                    .background(hungrTurmericGold)
                                            )
                                        }
                                        if (sc.tagline.isNotBlank()) {
                                            Spacer(Modifier.height(8.dp))
                                            Text(
                                                text = sc.tagline,
                                                color = subTextColor,
                                                fontSize = 13.5.sp,
                                                lineHeight = 19.sp
                                            )
                                        }
                                    }

                                    if (sc.rating.isNotBlank()) {
                                        Surface(
                                            shape = RoundedCornerShape(8.dp),
                                            color = if (isHungrContext) hungrRoyalMaroon else Color(0xFF166534)
                                        ) {
                                            Row(
                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                                verticalAlignment = Alignment.CenterVertically
                                            ) {
                                                Icon(
                                                    Icons.Filled.Star,
                                                    contentDescription = null,
                                                    tint = if (isHungrContext) hungrTurmericGold else Color.White,
                                                    modifier = Modifier.size(13.dp)
                                                )
                                                Spacer(Modifier.width(3.dp))
                                                Text(
                                                    text = sc.rating,
                                                    color = Color.White,
                                                    fontSize = 12.sp,
                                                    fontWeight = FontWeight.Bold
                                                )
                                            }
                                        }
                                    }
                                }

                                if (sc.address.isNotBlank()) {
                                    Spacer(Modifier.height(12.dp))
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Icon(
                                            Icons.Filled.LocationOn,
                                            contentDescription = null,
                                            tint = accentColor,
                                            modifier = Modifier.size(15.dp)
                                        )
                                        Spacer(Modifier.width(6.dp))
                                        Text(
                                            text = sc.address,
                                            color = bodyTextColor,
                                            fontSize = 12.5.sp
                                        )
                                    }
                                }
                            }
                        }

                        // 3. Exclusive Voucher / Offer Card
                        if (sc.discountOfferTitle.isNotBlank()) {
                            Surface(
                                shape = RoundedCornerShape(18.dp),
                                color = Color.Transparent,
                                border = if (isHungrContext) null else BorderStroke(1.dp, Color(0xFF22C55E)),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .background(
                                            if (isHungrContext) {
                                                Brush.linearGradient(listOf(hungrRoyalMaroon, hungrRoyalMaroonDark))
                                            } else {
                                                Brush.linearGradient(
                                                    listOf(Color(0xFF14532D).copy(alpha = 0.35f), Color(0xFF14532D).copy(alpha = 0.35f))
                                                )
                                            }
                                        )
                                        .padding(16.dp)
                                ) {
                                    Column {
                                        Row(
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            modifier = Modifier.fillMaxWidth()
                                        ) {
                                            Row(verticalAlignment = Alignment.CenterVertically) {
                                                Icon(
                                                    Icons.Filled.Discount,
                                                    contentDescription = null,
                                                    tint = if (isHungrContext) hungrTurmericGold else Color(0xFF4ADE80),
                                                    modifier = Modifier.size(20.dp)
                                                )
                                                Spacer(Modifier.width(8.dp))
                                                Text(
                                                    text = if (isHungrContext) "Hungr Launch Offer" else "DutyPe Member Exclusive",
                                                    color = if (isHungrContext) hungrTurmericGold else Color(0xFF4ADE80),
                                                    fontSize = 12.5.sp,
                                                    fontWeight = FontWeight.Bold
                                                )
                                            }

                                            if (sc.discountOfferCode.isNotBlank()) {
                                                Surface(
                                                    shape = RoundedCornerShape(8.dp),
                                                    color = if (isHungrContext) hungrTurmericGold else Color(0xFF166534),
                                                    border = BorderStroke(1.dp, if (isHungrContext) hungrTurmericGold else Color(0xFF4ADE80)),
                                                    modifier = Modifier.clickable {
                                                        clipboardManager.setText(AnnotatedString(sc.discountOfferCode))
                                                        Toast.makeText(context, "Code copied: ${sc.discountOfferCode}", Toast.LENGTH_SHORT).show()
                                                    }
                                                ) {
                                                    Row(
                                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                                        verticalAlignment = Alignment.CenterVertically
                                                    ) {
                                                        Text(
                                                            text = sc.discountOfferCode,
                                                            color = if (isHungrContext) hungrTextPrimary else Color.White,
                                                            fontWeight = FontWeight.ExtraBold,
                                                            fontSize = 12.sp
                                                        )
                                                        Spacer(Modifier.width(4.dp))
                                                        Icon(
                                                            Icons.Filled.ContentCopy,
                                                            contentDescription = null,
                                                            tint = if (isHungrContext) hungrTextPrimary else Color.White,
                                                            modifier = Modifier.size(12.dp)
                                                        )
                                                    }
                                                }
                                            }
                                        }

                                        Spacer(Modifier.height(8.dp))
                                        Text(
                                            text = sc.discountOfferTitle,
                                            fontWeight = FontWeight.Bold,
                                            fontSize = 15.sp,
                                            color = Color.White
                                        )
                                        if (sc.discountOfferTerms.isNotBlank()) {
                                            Spacer(Modifier.height(4.dp))
                                            Text(
                                                text = sc.discountOfferTerms,
                                                fontSize = 12.sp,
                                                color = if (isHungrContext) Color.White.copy(alpha = 0.88f) else Color(0xFF86EFAC)
                                            )
                                        }
                                    }
                                }
                            }
                        }

                        // 4. Highlights / Features
                        if (sc.highlights.isNotEmpty()) {
                            Surface(
                                shape = RoundedCornerShape(18.dp),
                                color = cardBg,
                                border = BorderStroke(1.dp, cardBorder),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Column(modifier = Modifier.padding(16.dp)) {
                                    Text(
                                        text = if (isHungrContext) "Why Order on Hungr?" else "Highlights",
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 15.sp,
                                        color = headingColor
                                    )
                                    Spacer(Modifier.height(10.dp))
                                    sc.highlights.forEach { h ->
                                        Row(
                                            modifier = Modifier.padding(vertical = 5.dp),
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Icon(
                                                Icons.Filled.CheckCircle,
                                                contentDescription = null,
                                                tint = if (isHungrContext) hungrLeafGreen else Color(0xFF38BDF8),
                                                modifier = Modifier.size(17.dp)
                                            )
                                            Spacer(Modifier.width(8.dp))
                                            Text(
                                                text = h,
                                                color = bodyTextColor,
                                                fontSize = 13.sp,
                                                lineHeight = 18.sp
                                            )
                                        }
                                    }
                                }
                            }
                        }

                        // 5. Gallery Images
                        if (sc.galleryImages.isNotEmpty()) {
                            Surface(
                                shape = RoundedCornerShape(18.dp),
                                color = cardBg,
                                border = BorderStroke(1.dp, cardBorder),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Column(modifier = Modifier.padding(16.dp)) {
                                    Text(
                                        text = "Photo Gallery",
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 14.5.sp,
                                        color = headingColor
                                    )
                                    Spacer(Modifier.height(10.dp))
                                    LazyRow(
                                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                                        modifier = Modifier.fillMaxWidth()
                                    ) {
                                        items(sc.galleryImages) { imgUrl ->
                                            AsyncImage(
                                                model = ImageRequest.Builder(context)
                                                    .data(imgUrl)
                                                    .crossfade(true)
                                                    .build(),
                                                contentDescription = null,
                                                contentScale = ContentScale.Crop,
                                                modifier = Modifier
                                                    .size(120.dp)
                                                    .clip(RoundedCornerShape(12.dp))
                                                    .border(1.dp, cardBorder, RoundedCornerShape(12.dp))
                                            )
                                        }
                                    }
                                }
                            }
                        }

                        // 6. About Description
                        if (sc.aboutDescription.isNotBlank()) {
                            Surface(
                                shape = RoundedCornerShape(18.dp),
                                color = if (isHungrContext) hungrWarmPeachTint else cardBg,
                                border = BorderStroke(1.dp, cardBorder),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Column(modifier = Modifier.padding(16.dp)) {
                                    Text(
                                        text = if (isHungrContext) "About Hungr" else "About",
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 14.5.sp,
                                        color = headingColor
                                    )
                                    Spacer(Modifier.height(8.dp))
                                    Text(
                                        text = sc.aboutDescription,
                                        color = if (isHungrContext) hungrTextBody else Color(0xFF94A3B8),
                                        fontSize = 13.sp,
                                        lineHeight = 19.sp
                                    )
                                }
                            }
                        }

                        Spacer(Modifier.height(30.dp))
                        Spacer(Modifier.navigationBarsPadding())
                    }
                }
            }
        }
    }
}

private fun openHungrPlayStore(context: android.content.Context, fallbackUrl: String) {
    val playStoreUrl = fallbackUrl.ifBlank { "https://play.google.com/store/apps/details?id=com.hungr.app" }
    val playStoreIntent = Intent(Intent.ACTION_VIEW, Uri.parse(playStoreUrl)).apply {
        setPackage("com.android.vending")
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    }
    runCatching {
        context.startActivity(playStoreIntent)
    }.onFailure {
        runCatching {
            context.startActivity(
                Intent(Intent.ACTION_VIEW, Uri.parse(playStoreUrl)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            )
        }.onFailure {
            Toast.makeText(context, "Could not open Play Store", Toast.LENGTH_SHORT).show()
        }
    }
}

private fun handleShowcaseAction(context: android.content.Context, actionUrl: String, navController: NavController? = null) {
    if (actionUrl.isBlank()) return
    val trimmed = actionUrl.trim()
    when {
        trimmed.contains("hungr", ignoreCase = true) || trimmed == "hungr-survey" -> {
            openHungrPlayStore(context, "https://play.google.com/store/apps/details?id=com.hungr.app")
        }
        trimmed == "services" || trimmed == "jobs" || trimmed == "partner" || trimmed.startsWith("dutype://") -> {
            if (navController != null) {
                com.example.dutype.utils.DeepLinkHandler.handleAnnouncementAction(trimmed, navController, context)
            } else {
                runCatching {
                    context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(trimmed)))
                }
            }
        }
        else -> {
            runCatching {
                val intent = Intent(Intent.ACTION_VIEW, Uri.parse(trimmed))
                context.startActivity(intent)
            }.onFailure {
                Toast.makeText(context, "Could not open link", Toast.LENGTH_SHORT).show()
            }
        }
    }
}
