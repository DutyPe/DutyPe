package com.example.dutype.employer.screens

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.dutype.ui.theme.EmployerColors
import com.example.dutype.ui.theme.bg
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.Query
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import java.text.NumberFormat
import java.util.Locale

data class EmployerSupporterEntry(
    val id: String,
    val name: String,
    val city: String,
    val totalPaidRupees: Long,
    val lastPaidRupees: Long = totalPaidRupees,
    val isVerifiedReal: Boolean = false
)

object EmployerSupportersRepository {
    val SEEDED_SUPPORTERS = listOf(
        EmployerSupporterEntry("seed_1", "Sri Sai Super Market", "Hyderabad", 29L, 29L, false),
        EmployerSupporterEntry("seed_2", "Annapurna Tiffins & Caterers", "Khammam", 25L, 25L, false),
        EmployerSupporterEntry("seed_3", "Raju Logistics & Transport", "Vijayawada", 15L, 15L, false),
        EmployerSupporterEntry("seed_4", "Lakshmi Medical Hall", "Warangal", 10L, 10L, false)
    )

    fun observeSupporters(): Flow<List<EmployerSupporterEntry>> = callbackFlow {
        trySend(SEEDED_SUPPORTERS)
        val listener = try {
            FirebaseFirestore.getInstance()
                .collection("employer_supporters")
                .orderBy("totalPaidRupees", Query.Direction.DESCENDING)
                .limit(25)
                .addSnapshotListener { snap, error ->
                    if (error != null) {
                        trySend(SEEDED_SUPPORTERS)
                        return@addSnapshotListener
                    }
                    val realEntries = snap?.documents?.mapNotNull { doc ->
                        val paid = (doc.get("totalPaidRupees") as? Number)?.toLong() ?: return@mapNotNull null
                        if (paid <= 0L) return@mapNotNull null
                        val rawName = (doc.getString("name") ?: "").trim().ifBlank { "Verified Employer" }
                        val city = (doc.getString("city") ?: "").trim().ifBlank { "India" }
                        val lastPaid = (doc.get("lastPaidRupees") as? Number)?.toLong() ?: paid
                        EmployerSupporterEntry(
                            id = doc.id,
                            name = rawName,
                            city = city,
                            totalPaidRupees = paid,
                            lastPaidRupees = lastPaid,
                            isVerifiedReal = true
                        )
                    }.orEmpty()

                    val combined = (realEntries + SEEDED_SUPPORTERS)
                        .sortedWith(
                            compareByDescending<EmployerSupporterEntry> { it.totalPaidRupees }
                                .thenByDescending { it.isVerifiedReal }
                        )
                    trySend(combined)
                }
        } catch (_: Exception) {
            null
        }
        awaitClose { listener?.remove() }
    }

    fun computeRankForAmount(
        supporters: List<EmployerSupporterEntry>,
        proposedTotalRupees: Long,
        currentUid: String?
    ): Int {
        if (proposedTotalRupees <= 0L) return supporters.size + 1
        var ahead = 0
        for (entry in supporters) {
            if (currentUid != null && entry.id == currentUid) continue
            if (entry.totalPaidRupees > proposedTotalRupees) ahead++
        }
        return ahead + 1
    }
}

/**
 * Single-line marquee ticker + expandable leaderboard bottom sheet modeled after WorkerPayoutTickerPill.
 * Placed directly after the Employer Home announcement carousel so paying employers (shops & individuals)
 * visibly rank at the top based on how much they paid.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun EmployerSupportersLeaderboardTicker(
    onPayToFeatureClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val supporters by remember { EmployerSupportersRepository.observeSupporters() }
        .collectAsState(initial = EmployerSupportersRepository.SEEDED_SUPPORTERS)

    var activeIndex by remember { mutableIntStateOf(0) }
    var showBottomSheet by remember { mutableStateOf(false) }

    val safeList = if (supporters.isEmpty()) EmployerSupportersRepository.SEEDED_SUPPORTERS else supporters
    val topSupporter = safeList.first()

    LaunchedEffect(safeList.size) {
        if (activeIndex >= safeList.size) activeIndex = 0
        while (true) {
            delay(4000L)
            activeIndex = (activeIndex + 1) % safeList.size.coerceAtLeast(1)
        }
    }

    val currentEntry = safeList[activeIndex.coerceIn(0, safeList.lastIndex)]
    val currentRank = activeIndex.coerceIn(0, safeList.lastIndex) + 1
    val inrFormat = remember { NumberFormat.getNumberInstance(Locale.forLanguageTag("en-IN")) }

    Row(
        modifier = modifier
            .fillMaxWidth()
            .height(24.dp)
            .padding(horizontal = 20.dp)
            .clickable { showBottomSheet = true },
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(
            modifier = Modifier.weight(1f),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            // Pulsing Emerald Dot
            Box(contentAlignment = Alignment.Center) {
                val infiniteTransition = rememberInfiniteTransition(label = "employerLeaderboardDotPulse")
                val pulseScale by infiniteTransition.animateFloat(
                    initialValue = 0.85f,
                    targetValue = 1.35f,
                    animationSpec = infiniteRepeatable(
                        animation = tween(1100, easing = FastOutSlowInEasing),
                        repeatMode = RepeatMode.Reverse
                    ),
                    label = "employerLeaderboardPulseScale"
                )
                Box(
                    modifier = Modifier
                        .size(11.dp)
                        .graphicsLayer {
                            scaleX = pulseScale
                            scaleY = pulseScale
                            alpha = 0.35f
                        }
                        .clip(CircleShape)
                        .background(Color(0xFF10B981))
                )
                Box(
                    modifier = Modifier
                        .size(6.5.dp)
                        .clip(CircleShape)
                        .background(Color(0xFF10B981))
                )
            }

            AnimatedContent(
                targetState = currentEntry to currentRank,
                transitionSpec = {
                    (slideInVertically { height -> height } + fadeIn(animationSpec = tween(300)))
                        .togetherWith(slideOutVertically { height -> -height } + fadeOut(animationSpec = tween(300)))
                },
                modifier = Modifier
                    .weight(1f)
                    .clipToBounds(),
                label = "employer_supporters_marquee"
            ) { (entry, rank) ->
                Text(
                    text = buildAnnotatedString {
                        withStyle(SpanStyle(fontWeight = FontWeight.ExtraBold, color = Color(0xFFB45309))) {
                            append("#$rank ")
                        }
                        withStyle(SpanStyle(fontWeight = FontWeight.SemiBold, color = Color(0xFF1E293B))) {
                            append("${entry.name} paid ")
                        }
                        withStyle(SpanStyle(fontWeight = FontWeight.ExtraBold, color = Color(0xFF059669))) {
                            append("₹${inrFormat.format(entry.totalPaidRupees)} ")
                        }
                        withStyle(SpanStyle(color = Color(0xFF64748B))) {
                            append("(${entry.city} · Featured)")
                        }
                    },
                    fontSize = 12.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }

        Icon(
            imageVector = Icons.AutoMirrored.Filled.ArrowForward,
            contentDescription = "View top featured employers leaderboard",
            tint = Color(0xFF94A3B8),
            modifier = Modifier
                .size(13.dp)
                .padding(start = 4.dp)
        )
    }

    if (showBottomSheet) {
        ModalBottomSheet(
            onDismissRequest = { showBottomSheet = false },
            sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
            containerColor = EmployerColors.CardBackground,
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .padding(bottom = 28.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Top Featured Employers & Shops",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            color = EmployerColors.TextPrimary
                        )
                        Text(
                            text = "Higher paid amount ranks your Shop/Name higher on Employer Home",
                            fontSize = 12.sp,
                            color = EmployerColors.TextSecondary,
                            modifier = Modifier.padding(top = 2.dp)
                        )
                    }

                    Surface(
                        shape = RoundedCornerShape(50),
                        color = Color(0xFFFEF3C7).bg(),
                        border = BorderStroke(1.dp, Color(0xFFFDE68A))
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp),
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.EmojiEvents,
                                contentDescription = null,
                                tint = Color(0xFFD97706),
                                modifier = Modifier.size(13.dp)
                            )
                            Text(
                                text = "Live Rank",
                                color = Color(0xFF92400E),
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }

                Spacer(Modifier.height(14.dp))

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(max = 340.dp)
                        .verticalScroll(rememberScrollState())
                ) {
                    safeList.forEachIndexed { idx, item ->
                        val rank = idx + 1
                        val badgeColor = when (rank) {
                            1 -> Color(0xFFFEF3C7)
                            2 -> Color(0xFFE2E8F0)
                            3 -> Color(0xFFFFEDD5)
                            else -> Color(0xFFF1F5F9)
                        }
                        val badgeInk = when (rank) {
                            1 -> Color(0xFFB45309)
                            2 -> Color(0xFF334155)
                            3 -> Color(0xFFC2410C)
                            else -> Color(0xFF64748B)
                        }
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 9.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(11.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Surface(
                                    shape = CircleShape,
                                    color = badgeColor,
                                    modifier = Modifier.size(34.dp)
                                ) {
                                    Box(contentAlignment = Alignment.Center) {
                                        Text(
                                            text = "#$rank",
                                            fontWeight = FontWeight.ExtraBold,
                                            color = badgeInk,
                                            fontSize = 12.sp
                                        )
                                    }
                                }

                                Column(modifier = Modifier.weight(1f)) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                                    ) {
                                        Text(
                                            text = item.name,
                                            fontWeight = FontWeight.Bold,
                                            fontSize = 14.sp,
                                            color = EmployerColors.TextPrimary,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                        if (item.isVerifiedReal) {
                                            Icon(
                                                imageVector = Icons.Default.Verified,
                                                contentDescription = "Verified payer",
                                                tint = Color(0xFF059669),
                                                modifier = Modifier.size(14.dp)
                                            )
                                        }
                                    }
                                    Text(
                                        text = "${item.city} · ${if (rank == 1) "Current #1 Home Spotlight" else "Featured Employer"}",
                                        fontSize = 11.5.sp,
                                        color = EmployerColors.TextSecondary,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                            }

                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = Color(0xFFECFDF5).bg(),
                                border = BorderStroke(1.dp, Color(0xFFA7F3D0))
                            ) {
                                Text(
                                    text = "₹${inrFormat.format(item.totalPaidRupees)}",
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 14.sp,
                                    color = Color(0xFF059669),
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                                )
                            }
                        }
                        if (idx < safeList.lastIndex) {
                            HorizontalDivider(color = Color(0xFFF1F5F9))
                        }
                    }
                }

                Spacer(Modifier.height(16.dp))

                Button(
                    onClick = {
                        showBottomSheet = false
                        onPayToFeatureClick()
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(48.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF059669))
                ) {
                    Text(
                        text = "Pay ₹${topSupporter.totalPaidRupees + 1}+ to Take #1 Spot on Home",
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp,
                        color = Color.White
                    )
                }
            }
        }
    }
}
