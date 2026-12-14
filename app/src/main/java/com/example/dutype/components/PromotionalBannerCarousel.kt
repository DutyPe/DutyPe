package com.example.dutype.components

import androidx.annotation.Keep
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay

/**
 * Data structure representing a promotional slide on Home screens.
 */
@Keep
data class HomePromoSlide(
    val tag: String,
    val tagBgColor: Color,
    val headline: String,
    val subheadline: String,
    val cta: String,
    val targetKey: String,
    val gradientColors: List<Color>,
    val ctaBgColor: Color,
    val ctaTextColor: Color,
    val imageUrl: String = ""
)

fun announcementToSlide(announcement: com.example.dutype.models.Announcement): HomePromoSlide {
    val isHungr = announcement.title.contains("hungr", ignoreCase = true) ||
        (announcement.actionRoute?.contains("hungr", ignoreCase = true) == true) ||
        (announcement.actionRoute?.contains("active_campaign", ignoreCase = true) == true)
    if (isHungr) {
        return HomePromoSlide(
            tag = "🟢 LIVE NOW · HUNGR APP",
            tagBgColor = Color(0xFF2E8B57),
            headline = announcement.title.ifBlank { "Hungr App is Live Now! 🥞" },
            subheadline = announcement.message,
            cta = "Install & Order",
            targetKey = announcement.actionRoute?.takeIf { it.isNotBlank() } ?: "showcase:active_campaign",
            gradientColors = listOf(Color(0xFF9E1022), Color(0xFF730916), Color(0xFF5C0611)),
            ctaBgColor = Color(0xFFF5A623),
            ctaTextColor = Color(0xFF3A0C0E)
        )
    }
    val (tag, tagBg, gradient) = when (announcement.type) {
        com.example.dutype.models.AnnouncementType.PROMOTION -> Triple(
            "🎁 SPECIAL PROMOTION",
            Color(0xFFF59E0B),
            listOf(Color(0xFF0F172A), Color(0xFF1E293B), Color(0xFF334155))
        )
        com.example.dutype.models.AnnouncementType.FEATURE -> Triple(
            "✨ NEW FEATURE",
            Color(0xFF8B5CF6),
            listOf(Color(0xFF2E1065), Color(0xFF3B0764), Color(0xFF581C87))
        )
        com.example.dutype.models.AnnouncementType.SUCCESS -> Triple(
            "✅ SUCCESS UPDATE",
            Color(0xFF10B981),
            listOf(Color(0xFF064E3B), Color(0xFF047857), Color(0xFF065F46))
        )
        com.example.dutype.models.AnnouncementType.WARNING -> Triple(
            "⚠️ IMPORTANT NOTICE",
            Color(0xFFEF4444),
            listOf(Color(0xFF7F1D1D), Color(0xFF991B1B), Color(0xFFB91C1C))
        )
        else -> Triple(
            "📢 DUTYPE ANNOUNCEMENT",
            Color(0xFF3B82F6),
            listOf(Color(0xFF0F172A), Color(0xFF1E3A8A), Color(0xFF1E40AF))
        )
    }
    return HomePromoSlide(
        tag = tag,
        tagBgColor = tagBg,
        headline = announcement.title.ifBlank { "DutyPe Announcement" },
        subheadline = announcement.message,
        cta = "Check Details",
        targetKey = announcement.actionRoute ?: "jobs",
        gradientColors = gradient,
        ctaBgColor = Color.White,
        ctaTextColor = Color(0xFF0F172A)
    )
}

fun showcaseToSlide(showcase: com.example.dutype.models.PromoShowcase): HomePromoSlide {
    val isHungr = showcase.id.equals("active_campaign", ignoreCase = true) ||
        showcase.id.contains("hungr", ignoreCase = true) ||
        showcase.title.contains("hungr", ignoreCase = true)
    if (isHungr) {
        return HomePromoSlide(
            tag = "🟢 LIVE NOW · HUNGR APP",
            tagBgColor = Color(0xFF2E8B57),
            headline = showcase.title.ifBlank { "Hungr App is Live Now! 🥞" },
            subheadline = showcase.tagline.ifBlank { showcase.aboutDescription },
            cta = "Install & Order",
            targetKey = "showcase:${showcase.id}",
            gradientColors = listOf(Color(0xFF9E1022), Color(0xFF730916), Color(0xFF5C0611)),
            ctaBgColor = Color(0xFFF5A623),
            ctaTextColor = Color(0xFF3A0C0E),
            imageUrl = showcase.heroImageUrl
        )
    }
    val tag = if (showcase.categoryBadge.isNotBlank()) {
        "🌟 ${showcase.categoryBadge.uppercase()}"
    } else {
        "🌟 BRAND LAUNCH"
    }
    val cta = if (showcase.discountOfferCode.isNotBlank()) {
        "Offer: ${showcase.discountOfferCode}"
    } else {
        "Explore"
    }
    return HomePromoSlide(
        tag = tag,
        tagBgColor = Color(0xFFF59E0B),
        headline = showcase.title.ifBlank { "DutyPe Showcase" },
        subheadline = showcase.tagline.ifBlank { showcase.aboutDescription },
        cta = cta,
        targetKey = "showcase:${showcase.id}",
        gradientColors = listOf(Color(0xFF0F172A), Color(0xFF1E3A8A), Color(0xFF1E40AF)),
        ctaBgColor = Color(0xFFF59E0B),
        ctaTextColor = Color(0xFF0F172A),
        imageUrl = showcase.heroImageUrl
    )
}

fun getSpinAndWinSlide(): HomePromoSlide {
    return HomePromoSlide(
        tag = "🎡 SPIN & WIN",
        tagBgColor = Color(0xFFF43F5E),
        headline = "Spin & Win Fun Coins! 🎰",
        subheadline = "Spin the lucky wheel for fun everyday and collect DutyPe Fun Coins!",
        cta = "Spin Now",
        targetKey = "spin_and_win",
        gradientColors = listOf(Color(0xFF4C0519), Color(0xFF881337), Color(0xFFBE123C)),
        ctaBgColor = Color(0xFFF43F5E),
        ctaTextColor = Color.White
    )
}

/**
 * Promotional Banner Carousel used across Worker and Employer Home Screens.
 * Automatically cycles through promotional slides configured via the web app.
 * Only displays actual live announcements / showcases published in Firestore.
 * When empty (no active announcements or all deleted/paused), returns without rendering.
 */
@Composable
fun PromotionalBannerCarousel(
    isWorker: Boolean,
    onAction: (targetKey: String) -> Unit,
    modifier: Modifier = Modifier,
    customSlides: List<HomePromoSlide> = emptyList()
) {
    val slides = remember(customSlides) {
        customSlides.distinctBy { it.targetKey.ifBlank { it.headline } }
    }

    if (slides.isEmpty()) return

    val pagerState = rememberPagerState(pageCount = { slides.size })

    // Auto-advance every 4.5 seconds - resilient to navigation transitions and user touch
    LaunchedEffect(pagerState, slides.size) {
        if (slides.size > 1) {
            while (true) {
                delay(4500)
                if (!pagerState.isScrollInProgress) {
                    val currentCount = pagerState.pageCount
                    if (currentCount > 1) {
                        val nextPage = (pagerState.currentPage + 1) % currentCount
                        try {
                            pagerState.animateScrollToPage(
                                page = nextPage,
                                animationSpec = tween(durationMillis = 650, easing = FastOutSlowInEasing)
                            )
                        } catch (e: Exception) {
                            // Recover cleanly on next interval
                        }
                    }
                }
            }
        }
    }

    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(8.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        HorizontalPager(
            state = pagerState,
            modifier = Modifier.fillMaxWidth()
        ) { page: Int ->
            val slide = slides.getOrNull(page) ?: return@HorizontalPager
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(20.dp))
                    .clickable { runCatching { onAction(slide.targetKey) } },
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = Color.Transparent),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Brush.linearGradient(slide.gradientColors))
                        .padding(18.dp)
                ) {
                    Column(
                        modifier = Modifier.fillMaxWidth(),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        // Tag chip
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(6.dp))
                                .background(slide.tagBgColor)
                                .padding(horizontal = 8.dp, vertical = 3.dp)
                        ) {
                            Text(
                                text = slide.tag,
                                color = if (slide.tagBgColor == Color.White) Color(0xFF0F172A) else Color.White,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 0.5.sp
                            )
                        }

                        // Headline
                        Text(
                            text = slide.headline,
                            fontSize = 17.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White,
                            lineHeight = 22.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )

                        // Subheadline
                        Text(
                            text = slide.subheadline,
                            fontSize = 12.sp,
                            color = Color.White.copy(alpha = 0.85f),
                            lineHeight = 16.sp,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis
                        )

                        Spacer(modifier = Modifier.height(2.dp))

                        // CTA Button
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier
                                .clip(RoundedCornerShape(50))
                                .background(slide.ctaBgColor)
                                .padding(horizontal = 14.dp, vertical = 7.dp)
                        ) {
                            Text(
                                text = slide.cta,
                                color = slide.ctaTextColor,
                                fontWeight = FontWeight.Bold,
                                fontSize = 12.sp
                            )
                            Spacer(modifier = Modifier.width(4.dp))
                            Icon(
                                Icons.AutoMirrored.Filled.ArrowForward,
                                contentDescription = null,
                                tint = slide.ctaTextColor,
                                modifier = Modifier.size(12.dp)
                            )
                        }
                    }
                }
            }
        }

        // Indicator dots
        if (slides.size > 1) {
            Row(
                horizontalArrangement = Arrangement.spacedBy(5.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                slides.indices.forEach { index ->
                    val isSelected = pagerState.currentPage == index
                    val width by animateDpAsState(
                        targetValue = if (isSelected) 16.dp else 5.dp,
                        label = "dot_width"
                    )
                    Box(
                        modifier = Modifier
                            .height(5.dp)
                            .width(width)
                            .clip(CircleShape)
                            .background(if (isSelected) Color(0xFF0F172A) else Color(0xFFCBD5E1))
                    )
                }
            }
        }
    }
}
