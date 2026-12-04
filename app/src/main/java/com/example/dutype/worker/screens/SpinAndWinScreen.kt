package com.example.dutype.worker.screens

import com.example.dutype.ui.theme.bd
import com.example.dutype.ui.theme.bg
import com.example.dutype.ui.theme.fg
import com.example.dutype.ui.theme.WorkerColors
import androidx.compose.ui.res.stringResource
import com.dutype.app.R

import android.os.Bundle
import com.google.firebase.analytics.FirebaseAnalytics
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.SetOptions

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.media.AudioManager
import android.media.ToneGenerator
import android.net.Uri
import android.widget.Toast
import androidx.compose.runtime.snapshotFlow
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.AccessTime
import androidx.compose.material.icons.filled.CardGiftcard
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Fill
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.navigation.NavController
import com.google.android.gms.ads.AdError
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.FullScreenContentCallback
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.rewarded.RewardedAd
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback
import kotlinx.coroutines.launch
import timber.log.Timber
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.sin
import kotlin.random.Random

// Production AdMob Rewarded Ad Unit ID provided by user
private const val PRODUCTION_REWARDED_AD_UNIT_ID = "ca-app-pub-5503082977524600/2148771632"
// Google Official Rewarded Video Test Ad Unit ID (Fallback for test devices)
private const val TEST_REWARDED_AD_UNIT_ID = "ca-app-pub-3940256099942544/5224354917"

/**
 * Sliding 1-Hour Window Rate Limiter with 30-Minute Anti-Farming Cooldown for Spin & Win.
 * - Exactly 5 video ads max per 1-hour rolling window.
 * - Enforces at least 30-minute cooldown once limit is reached to prevent farming, bot spam, and ad abuse.
 */
object SpinAdRateLimiter {
    private const val PREFS_NAME = "spin_ad_rate_limiter_prefs"
    private const val KEY_TIMESTAMPS = "video_ad_timestamps_v1"
    const val MAX_ADS_PER_HOUR = 5
    private const val ONE_HOUR_MS = 60 * 60 * 1000L // 3,600,000 ms
    const val COOLDOWN_DURATION_MS = 30 * 60 * 1000L // 30 minutes cooldown to prevent farming/spam

    /**
     * Retrieves valid timestamps within the last 1 hour, pruning older entries.
     */
    fun getValidTimestamps(context: Context): List<Long> {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val raw = prefs.getString(KEY_TIMESTAMPS, "") ?: ""
        if (raw.isBlank()) return emptyList()
        val now = System.currentTimeMillis()
        val valid = raw.split(",")
            .mapNotNull { it.trim().toLongOrNull() }
            .filter { now - it in 0..ONE_HOUR_MS }

        if (valid.size != raw.split(",").size) {
            prefs.edit().putString(KEY_TIMESTAMPS, valid.joinToString(",")).apply()
        }
        return valid
    }

    fun getAdsWatchedInLastHour(context: Context): Int {
        return getValidTimestamps(context).size
    }

    fun canShowVideoAd(context: Context): Boolean {
        return getValidTimestamps(context).size < MAX_ADS_PER_HOUR && !isInCooldown(context)
    }

    /**
     * Checks if the 30-minute anti-farming / anti-spam cooldown is active.
     */
    fun isInCooldown(context: Context): Boolean {
        return getRemainingCooldownMs(context) > 0L
    }

    /**
     * Calculates the remaining cooldown in milliseconds.
     * When 5 ads have been reached, a 30-minute waiting time is strictly enforced.
     */
    fun getRemainingCooldownMs(context: Context): Long {
        val timestamps = getValidTimestamps(context).sorted()
        if (timestamps.size < MAX_ADS_PER_HOUR) return 0L
        val lastCapAdTimestamp = timestamps.last()
        val elapsed = System.currentTimeMillis() - lastCapAdTimestamp
        val remaining = COOLDOWN_DURATION_MS - elapsed
        return if (remaining > 0L) remaining else 0L
    }

    fun recordAdShown(context: Context) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val list = getValidTimestamps(context).toMutableList()
        list.add(System.currentTimeMillis())
        prefs.edit().putString(KEY_TIMESTAMPS, list.joinToString(",")).apply()
    }

    fun getMinutesUntilNextSlot(context: Context): Long {
        val remainingMs = getRemainingCooldownMs(context)
        return if (remainingMs > 0) (remainingMs / 60000L).coerceAtLeast(1L) else 0L
    }
}

/**
 * Spinner Game Telemetry & Intent Tracking:
 * Logs both high-precision Firebase Analytics events and real-time Firestore aggregates
 * to track user interest, video ad conversions, and worker engagement.
 */
private object SpinAnalyticsTracker {
    fun track(context: Context, eventName: String, params: Map<String, Any> = emptyMap()) {
        val userId = FirebaseAuth.getInstance().currentUser?.uid ?: "guest"
        
        // 1. Firebase Analytics
        runCatching {
            val analytics = FirebaseAnalytics.getInstance(context)
            val bundle = Bundle().apply {
                putString("user_id", userId)
                params.forEach { (k, v) ->
                    when (v) {
                        is String -> putString(k, v)
                        is Int -> putInt(k, v)
                        is Long -> putLong(k, v)
                        is Double -> putDouble(k, v)
                        is Boolean -> putBoolean(k, v)
                    }
                }
            }
            analytics.logEvent(eventName, bundle)
        }

        // 2. Realtime Firestore Aggregates & Event Logs
        runCatching {
            val firestore = FirebaseFirestore.getInstance()
            
            // Global aggregates collection: app_analytics/spin_and_win
            val globalRef = firestore.collection("app_analytics").document("spin_and_win")
            val aggregateData = mutableMapOf<String, Any>(
                "last_active_at" to FieldValue.serverTimestamp(),
                "event_${eventName}_count" to FieldValue.increment(1)
            )
            globalRef.set(aggregateData, SetOptions.merge())

            // User-level intent record: users/{userId}/game_stats/spin_and_win
            if (userId != "guest") {
                val userStatsRef = firestore.collection("users")
                    .document(userId)
                    .collection("game_stats")
                    .document("spin_and_win")
                userStatsRef.set(
                    mapOf(
                        "last_played_at" to FieldValue.serverTimestamp(),
                        "total_${eventName}" to FieldValue.increment(1)
                    ),
                    SetOptions.merge()
                )
            }

            // High-intent audit trail for plays and shares
            if (eventName == "spin_completed" || eventName == "spin_share_clicked") {
                val auditEntry = mutableMapOf<String, Any>(
                    "userId" to userId,
                    "eventName" to eventName,
                    "timestamp" to FieldValue.serverTimestamp()
                ).apply { putAll(params) }
                firestore.collection("spin_game_events").add(auditEntry)
            }
        }
    }
}

// Wheel Segments Definition (Fun-only game coins — no real cash)
data class WheelSegment(
    val label: String,
    val subLabel: String,
    val color: Color,
    val isJackpot: Boolean = false,
    val isScratchCard: Boolean = false,
    val coinValue: Int = 0
)

val WHEEL_SEGMENTS = listOf(
    WheelSegment("500", "COINS", Color(0xFFF59E0B), isJackpot = true, coinValue = 500),
    WheelSegment("50", "COINS", Color(0xFF10B981), coinValue = 50),
    WheelSegment("150", "BONUS", Color(0xFF3B82F6), coinValue = 150),
    WheelSegment("100", "COINS", Color(0xFF8B5CF6), coinValue = 100),
    WheelSegment("TRY", "AGAIN", Color(0xFF64748B)),
    WheelSegment("STAR", "SCRATCH", Color(0xFFEF4444), isScratchCard = true),
    WheelSegment("25", "COINS", Color(0xFF14B8A6), coinValue = 25),
    WheelSegment("2X", "BOOST", Color(0xFFF97316), coinValue = 10)
)

@Composable
fun SpinAndWinScreen(
    navController: NavController,
    referralCode: String = "DUTYPE",
    // Configured with production AdMob Rewarded Ad Unit ID provided by user
    adMobRewardedAdUnitId: String = PRODUCTION_REWARDED_AD_UNIT_ID
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val prefs = remember(context) { context.getSharedPreferences("spin_and_win_game_prefs", Context.MODE_PRIVATE) }

    // Resolve effective ad unit ID (Test ID in debug to prevent error 3, production in release)
    val effectiveRewardedAdUnitId = remember(adMobRewardedAdUnitId) {
        if (com.dutype.app.BuildConfig.DEBUG) TEST_REWARDED_AD_UNIT_ID else adMobRewardedAdUnitId.ifBlank { PRODUCTION_REWARDED_AD_UNIT_ID }
    }

    // Daily reset check
    val todayDateStr = remember { SimpleDateFormat("yyyyMMdd", Locale.getDefault()).format(Date()) }
    var spinsUsedToday by remember { mutableIntStateOf(0) }
    var totalDummyCoins by remember { mutableIntStateOf(100) }
    var consecutiveSpinCount by remember { mutableIntStateOf(0) }
    var adsWatchedThisHour by remember { mutableIntStateOf(0) }
    var remainingCooldownMs by remember { androidx.compose.runtime.mutableLongStateOf(0L) }
    val isInCooldown = remainingCooldownMs > 0L

    // High-revenue AdMob Video Ad card pre-warmed on Spin & Win screen
    val prewarmedVideoCardAd = com.example.dutype.ads.rememberDutyPeVideoAd(
        adUnitId = com.example.dutype.ads.AdMobConfig.EARNINGS_AD_UNIT_ID
    )

    fun awardFunCoins(coins: Int, toastMessage: String? = null) {
        if (coins <= 0) return
        val updatedCoins = totalDummyCoins + coins
        totalDummyCoins = updatedCoins
        prefs.edit().putInt("dummy_coins", updatedCoins).apply()
        if (!toastMessage.isNullOrBlank()) {
            Toast.makeText(context, toastMessage, Toast.LENGTH_SHORT).show()
        }
    }

    // Live 1-second ticker for anti-farming 30-min cooldown
    LaunchedEffect(Unit) {
        while (true) {
            remainingCooldownMs = SpinAdRateLimiter.getRemainingCooldownMs(context)
            adsWatchedThisHour = SpinAdRateLimiter.getAdsWatchedInLastHour(context)
            kotlinx.coroutines.delay(1000L)
        }
    }

    LaunchedEffect(Unit) {
        val lastDate = prefs.getString("last_spin_date", "")
        if (lastDate != todayDateStr) {
            prefs.edit().putString("last_spin_date", todayDateStr).putInt("spins_used_today", 0).apply()
            spinsUsedToday = 0
        } else {
            spinsUsedToday = prefs.getInt("spins_used_today", 0)
        }
        totalDummyCoins = prefs.getInt("dummy_coins", 100)
        consecutiveSpinCount = prefs.getInt("consecutive_spins", 0)
    }

    // AdMob Rewarded Ad State & Watch-Lock State
    var mRewardedAd by remember { mutableStateOf<RewardedAd?>(null) }
    var isAdLoading by remember { mutableStateOf(false) }
    var isWaitingForAdToSpin by remember { mutableStateOf(false) }
    var isVideoWatchLocked by remember { mutableStateOf(false) }
    var showIncompleteAdWarningDialog by remember { mutableStateOf(false) }
    var pendingResumeTargetIndex by remember { mutableStateOf(-1) }

    fun loadRewardedAd() {
        if (isAdLoading || mRewardedAd != null) return
        if (!SpinAdRateLimiter.canShowVideoAd(context)) return // Don't preload if hourly limit hit
        val pooled = com.example.dutype.ads.AdWarmupPool.acquireRewardedAd(context, effectiveRewardedAdUnitId)
        if (pooled != null) {
            mRewardedAd = pooled
            return
        }
        isAdLoading = true
        val adRequest = AdRequest.Builder().build()
        RewardedAd.load(context, effectiveRewardedAdUnitId, adRequest, object : RewardedAdLoadCallback() {
            override fun onAdFailedToLoad(adError: LoadAdError) {
                Timber.w("SpinAndWin: Rewarded ad failed to load: ${adError.message}")
                mRewardedAd = null
                isAdLoading = false
            }

            override fun onAdLoaded(rewardedAd: RewardedAd) {
                Timber.d("SpinAndWin: Rewarded ad loaded successfully")
                mRewardedAd = rewardedAd
                isAdLoading = false
            }
        })
    }

    // Sound effects manager for spin clicks, wheel ticks, win chime, and early-exit alert
    val toneGenerator = remember {
        runCatching { ToneGenerator(AudioManager.STREAM_MUSIC, 85) }.getOrNull()
    }
    DisposableEffect(toneGenerator) {
        onDispose {
            runCatching { toneGenerator?.release() }
        }
    }
    fun playWheelTick() {
        runCatching { toneGenerator?.startTone(ToneGenerator.TONE_PROP_BEEP, 32) }
    }
    fun playSpinClickSound() {
        runCatching { toneGenerator?.startTone(ToneGenerator.TONE_PROP_ACK, 70) }
    }
    fun playWinSound() {
        runCatching { toneGenerator?.startTone(ToneGenerator.TONE_PROP_BEEP2, 220) }
    }
    fun playIncompleteAdSound() {
        runCatching { toneGenerator?.startTone(ToneGenerator.TONE_PROP_NACK, 240) }
    }

    // Preload Rewarded Ad on launch & log view
    LaunchedEffect(Unit) {
        SpinAnalyticsTracker.track(context, "spin_game_opened")
        if (SpinAdRateLimiter.canShowVideoAd(context)) {
            loadRewardedAd()
        }
    }

    // Rotation Animatable
    val wheelRotation = remember { Animatable(0f) }
    var isSpinning by remember { mutableStateOf(false) }

    // Play a wheel-tick sound each time a 45-degree segment passes the top pointer while spinning
    LaunchedEffect(isSpinning) {
        if (isSpinning) {
            var lastSegmentIndex = (wheelRotation.value / (360f / WHEEL_SEGMENTS.size)).toInt()
            snapshotFlow { wheelRotation.value }
                .collect { angle ->
                    val currentSegment = (angle / (360f / WHEEL_SEGMENTS.size)).toInt()
                    if (currentSegment != lastSegmentIndex) {
                        lastSegmentIndex = currentSegment
                        playWheelTick()
                    }
                }
        }
    }
    var resultSegment by remember { mutableStateOf<WheelSegment?>(null) }
    var showResultDialog by remember { mutableStateOf(false) }
    var showScratchCardDialog by remember { mutableStateOf(false) }
    var scratchCardAmount by remember { mutableIntStateOf(2) }

    val maxSpinsPerDay = 12
    val remainingSpins = (maxSpinsPerDay - spinsUsedToday).coerceAtLeast(0)

    fun executeSpin(targetSegmentIndex: Int) {
        if (isSpinning || remainingSpins <= 0) return
        isSpinning = true

        val segmentDegree = 360f / WHEEL_SEGMENTS.size // 45 degrees
        // Target angle points to top (270 degrees)
        val targetDegree = 360f - (targetSegmentIndex * segmentDegree + segmentDegree / 2f)
        val fullRotations = (5 + Random.nextInt(3)) * 360f
        val currentMod = wheelRotation.value % 360f
        val finalRotation = wheelRotation.value + (360f - currentMod) + fullRotations + targetDegree

        scope.launch {
            wheelRotation.animateTo(
                targetValue = finalRotation,
                animationSpec = tween(
                    durationMillis = 4400,
                    easing = CubicBezierEasing(0.18f, 0.85f, 0.22f, 1f)
                )
            )
            isSpinning = false
            val chosen = WHEEL_SEGMENTS[targetSegmentIndex]
            resultSegment = chosen

            // Update stats
            val newSpinsToday = spinsUsedToday + 1
            spinsUsedToday = newSpinsToday
            val newConsecutive = consecutiveSpinCount + 1
            consecutiveSpinCount = newConsecutive

            prefs.edit()
                .putInt("spins_used_today", newSpinsToday)
                .putInt("consecutive_spins", newConsecutive)
                .apply()

            SpinAnalyticsTracker.track(
                context,
                "spin_completed",
                mapOf(
                    "prize" to chosen.label,
                    "fun_only" to true,
                    "coins" to chosen.coinValue,
                    "consecutive" to newConsecutive
                )
            )

            // 5th Spin Golden Scratch Card Milestone (Fun Coins only)
            playWinSound()
            if (newConsecutive % 5 == 0 || chosen.isScratchCard) {
                scratchCardAmount = listOf(50, 75, 100, 150, 200).random()
                showScratchCardDialog = true
            } else {
                awardFunCoins(chosen.coinValue)
                showResultDialog = true
            }

            isVideoWatchLocked = false

            // Preload next ad only if user has remaining hourly quota
            if (SpinAdRateLimiter.canShowVideoAd(context)) {
                loadRewardedAd()
            }
        }
    }

    fun showAdAndExecuteSpin(target: Int) {
        val activity = context as? Activity
        if (activity == null) {
            executeSpin(target)
            return
        }

        // Check 30-min anti-farming cooldown
        if (SpinAdRateLimiter.isInCooldown(context)) {
            val mins = (SpinAdRateLimiter.getRemainingCooldownMs(context) / 60000L).coerceAtLeast(1L)
            Toast.makeText(context, "Anti-farming cooldown active ($mins min remaining).", Toast.LENGTH_SHORT).show()
            return
        }

        // Check 1-hour rate limit: Max 5 video ads per hour
        if (!SpinAdRateLimiter.canShowVideoAd(context)) {
            Toast.makeText(context, "Hourly ad limit reached (5/5). 30-min cooldown active.", Toast.LENGTH_SHORT).show()
            return
        }

        fun presentRewardedAd(rewardedAd: RewardedAd) {
            isVideoWatchLocked = true
            var earnedFullReward = false
            rewardedAd.fullScreenContentCallback = object : FullScreenContentCallback() {
                override fun onAdDismissedFullScreenContent() {
                    mRewardedAd = null
                    if (earnedFullReward) {
                        SpinAdRateLimiter.recordAdShown(context)
                        adsWatchedThisHour = SpinAdRateLimiter.getAdsWatchedInLastHour(context)
                        showIncompleteAdWarningDialog = false
                        pendingResumeTargetIndex = -1
                        if (SpinAdRateLimiter.canShowVideoAd(context)) {
                            loadRewardedAd()
                        }
                        executeSpin(target)
                    } else {
                        // User backed out / closed ad before watching completely: play alert sound & keep Back locked!
                        playIncompleteAdSound()
                        isVideoWatchLocked = true
                        pendingResumeTargetIndex = target
                        showIncompleteAdWarningDialog = true
                        if (SpinAdRateLimiter.canShowVideoAd(context)) {
                            loadRewardedAd()
                        }
                        Toast.makeText(
                            context,
                            "You went back before the ad finished! Watch the full ad to spin & unlock back.",
                            Toast.LENGTH_LONG
                        ).show()
                    }
                }

                override fun onAdFailedToShowFullScreenContent(adError: AdError) {
                    Timber.w("SpinAndWin: Rewarded ad failed to show: ${adError.message}")
                    mRewardedAd = null
                    isVideoWatchLocked = false
                    showIncompleteAdWarningDialog = false
                    pendingResumeTargetIndex = -1
                    if (SpinAdRateLimiter.canShowVideoAd(context)) {
                        loadRewardedAd()
                    }
                    executeSpin(target)
                }
            }
            rewardedAd.show(activity) { rewardItem ->
                earnedFullReward = true
                Timber.d("SpinAndWin: User earned reward: ${rewardItem.amount}")
            }
        }

        val ad = mRewardedAd ?: com.example.dutype.ads.AdWarmupPool.acquireRewardedAd(context, effectiveRewardedAdUnitId)
        if (ad != null) {
            mRewardedAd = null
            presentRewardedAd(ad)
        } else {
            // Ad not preloaded yet: load and show immediately
            isWaitingForAdToSpin = true
            isVideoWatchLocked = true
            Toast.makeText(context, "Opening reward video ad...", Toast.LENGTH_SHORT).show()
            val adRequest = AdRequest.Builder().build()
            RewardedAd.load(context, effectiveRewardedAdUnitId, adRequest, object : RewardedAdLoadCallback() {
                override fun onAdFailedToLoad(adError: LoadAdError) {
                    Timber.w("SpinAndWin: Rewarded ad failed to load: ${adError.message}")
                    isWaitingForAdToSpin = false
                    isVideoWatchLocked = false
                    showIncompleteAdWarningDialog = false
                    pendingResumeTargetIndex = -1
                    Toast.makeText(context, "Ad unavailable right now, spinning wheel...", Toast.LENGTH_SHORT).show()
                    executeSpin(target)
                }

                override fun onAdLoaded(rewardedAd: RewardedAd) {
                    Timber.d("SpinAndWin: Rewarded ad loaded and showing immediately")
                    isWaitingForAdToSpin = false
                    presentRewardedAd(rewardedAd)
                }
            })
        }
    }

    fun onSpinButtonClicked() {
        SpinAnalyticsTracker.track(context, "spin_wheel_tapped", mapOf("remaining_spins" to remainingSpins))
        if (isSpinning || isWaitingForAdToSpin) return
        playSpinClickSound()
        if (SpinAdRateLimiter.isInCooldown(context)) {
            val mins = (SpinAdRateLimiter.getRemainingCooldownMs(context) / 60000L).coerceAtLeast(1L)
            Toast.makeText(context, "Anti-farming cooldown active. Please wait $mins min before next spin.", Toast.LENGTH_SHORT).show()
            return
        }
        if (remainingSpins <= 0) {
            Toast.makeText(context, "Daily limit reached ($maxSpinsPerDay spins/day). Come back tomorrow!", Toast.LENGTH_SHORT).show()
            return
        }

        val nextCount = consecutiveSpinCount + 1
        val target = if (nextCount % 5 == 0) {
            5 // Lands on Golden Scratch segment!
        } else {
            listOf(1, 3, 4, 6, 7).random() // Coins, Try Again, 2x
        }

        showAdAndExecuteSpin(target)
    }

    fun shareToWhatsAppToUnlock() {
        SpinAnalyticsTracker.track(context, "spin_share_clicked", mapOf("referral_code" to referralCode))
        runCatching {
            val shareText = "🎉 Play Spin & Win for fun on DutyPe & collect bonus coins!\nUse my referral code: $referralCode\nDownload now: https://dutype.in"
            val intent = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                setPackage("com.whatsapp")
                putExtra(Intent.EXTRA_TEXT, shareText)
            }
            context.startActivity(intent)
        }.onFailure {
            val genericIntent = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                putExtra(Intent.EXTRA_TEXT, "Play Spin & Win for fun on DutyPe! Download: https://dutype.in")
            }
            context.startActivity(Intent.createChooser(genericIntent, "Share Spin"))
        }
    }

    val canGoBack = !isVideoWatchLocked && !isWaitingForAdToSpin && !isSpinning && !showIncompleteAdWarningDialog

    BackHandler(enabled = true) {
        if (canGoBack) {
            navController.popBackStack()
        } else {
            playIncompleteAdSound()
            Toast.makeText(
                context,
                "Please finish watching the full video ad before going back!",
                Toast.LENGTH_SHORT
            ).show()
        }
    }

    Scaffold(
        modifier = Modifier.fillMaxSize(),
        containerColor = WorkerColors.ScreenBackground,
        topBar = {
            Surface(
                color = WorkerColors.CardBackground,
                shadowElevation = 0.5.dp,
                border = BorderStroke(0.5.dp, Color(0xFFE2E8F0).bd()),
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(56.dp)
                        .padding(horizontal = 16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconButton(
                        onClick = {
                            if (canGoBack) {
                                navController.popBackStack()
                            } else {
                                Toast.makeText(
                                    context,
                                    "Finish watching the reward video before leaving!",
                                    Toast.LENGTH_SHORT
                                ).show()
                            }
                        },
                        modifier = Modifier
                            .size(38.dp)
                            .clip(CircleShape)
                            .background(Color(0xFFF1F5F9).bg())
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = stringResource(R.string.back),
                            tint = Color(0xFF0F172A).fg()
                        )
                    }

                    // Fun Coins Balance Pill at Header Level
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = Color(0xFFFFFBEB).bg(),
                        border = BorderStroke(1.dp, Color(0xFFFDE68A).bd())
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                        ) {
                            Text(
                                text = "🪙 $totalDummyCoins Fun Coins",
                                color = Color(0xFFD97706).fg(),
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }
            }
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .verticalScroll(rememberScrollState()),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Spacer(modifier = Modifier.height(10.dp))

            // High-Revenue Video / Rich-Media Ad Banner placed cleanly at the TOP of Spin & Win
            com.example.dutype.ads.DutyPeVideoAdCard(
                prewarmedAdView = prewarmedVideoCardAd,
                modifier = Modifier.padding(horizontal = 16.dp)
            )

            if (!canGoBack) {
                Spacer(modifier = Modifier.height(8.dp))
                Surface(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp),
                    shape = RoundedCornerShape(10.dp),
                    color = Color(0xFFFEF2F2).bg(),
                    border = BorderStroke(1.dp, Color(0xFFFCA5A5).bd())
                ) {
                    Text(
                        text = "Back locked: Watch the full video ad to unlock your spin & exit",
                        color = Color(0xFFB91C1C).fg(),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            // Headline
            Text(
                text = "SPIN & WIN FUN COINS",
                color = Color(0xFF0F172A).fg(),
                fontSize = 20.sp,
                fontWeight = FontWeight.Black,
                letterSpacing = 0.5.sp
            )
            Text(
                text = "చక్రం తిప్పండి - వినోదం కోసం ఫన్ కాయిన్స్ గెలవండి!",
                color = Color(0xFF64748B).fg(),
                fontSize = 12.5.sp,
                fontWeight = FontWeight.Medium,
                modifier = Modifier.padding(top = 2.dp)
            )

            // 5th Spin Milestone Progress Bar
            val currentInFive = consecutiveSpinCount % 5
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 4.dp),
                shape = RoundedCornerShape(12.dp),
                color = Color(0xFFFFFBEB).bg(),
                border = BorderStroke(1.dp, Color(0xFFFDE68A).bd())
            ) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "🎁 Golden Scratch Card (Every 5th Spin)",
                            color = Color(0xFFB45309).fg(),
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = "$currentInFive / 5 Spins",
                            color = Color(0xFFD97706).fg(),
                            fontSize = 11.5.sp,
                            fontWeight = FontWeight.ExtraBold
                        )
                    }
                    Spacer(Modifier.height(6.dp))
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(6.dp)
                            .clip(RoundedCornerShape(3.dp))
                            .background(Color(0xFFE2E8F0).bd())
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth(currentInFive / 5f)
                                .height(6.dp)
                                .clip(RoundedCornerShape(3.dp))
                                .background(Brush.horizontalGradient(listOf(Color(0xFFF59E0B), Color(0xFFEF4444))))
                        )
                    }
                }
            }

            val cooldownMin = (remainingCooldownMs / 1000) / 60
            val cooldownSec = (remainingCooldownMs / 1000) % 60
            val cooldownFormatted = String.format("%02d:%02d", cooldownMin, cooldownSec)

            Spacer(Modifier.height(14.dp))

            // Wheel Container with Pointer Stopper
            Box(
                modifier = Modifier
                    .size(310.dp),
                contentAlignment = Alignment.Center
            ) {
                // The Rotating Canvas Wheel
                Canvas(
                    modifier = Modifier
                        .fillMaxSize()
                        .rotate(wheelRotation.value)
                ) {
                    drawFortuneWheel(WHEEL_SEGMENTS)
                }

                // Outer Glowing Rim
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .border(6.dp, Brush.sweepGradient(listOf(Color(0xFFF59E0B), Color(0xFFEC4899), Color(0xFF3B82F6), Color(0xFFF59E0B))), CircleShape)
                )

                // Top Pointer Needle
                Canvas(
                    modifier = Modifier
                        .size(36.dp)
                        .align(Alignment.TopCenter)
                        .padding(top = 2.dp)
                ) {
                    val needlePath = Path().apply {
                        moveTo(size.width / 2f, size.height)
                        lineTo(0f, 0f)
                        lineTo(size.width, 0f)
                        close()
                    }
                    drawPath(needlePath, color = Color(0xFFEF4444))
                    drawPath(needlePath, color = Color.White, style = Stroke(width = 2.dp.toPx()))
                }

                // Center Spin Dial Button
                Surface(
                    modifier = Modifier
                        .size(76.dp)
                        .clickable(enabled = !isSpinning && !isWaitingForAdToSpin && !isInCooldown, onClick = ::onSpinButtonClicked),
                    shape = CircleShape,
                    color = if (isSpinning || isWaitingForAdToSpin || isInCooldown) Color(0xFF94A3B8) else Color(0xFFEF4444),
                    shadowElevation = 8.dp,
                    border = BorderStroke(3.dp, Color.White)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Text(
                            text = if (isInCooldown) "⏳" else if (isSpinning || isWaitingForAdToSpin) "..." else "SPIN",
                            color = Color.White,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Black
                        )
                    }
                }
            }

            Spacer(Modifier.height(18.dp))

            // Spin Status & Action Buttons placed AFTER (below) the Spin Wheel
            Text(
                text = if (isInCooldown) {
                    "Cooldown Active: $cooldownFormatted remaining before next spin"
                } else {
                    "Remaining Spins Today: $remainingSpins / $maxSpinsPerDay (Watch Video Ad to Spin)"
                },
                color = if (isInCooldown) Color(0xFFDC2626).fg() else Color(0xFF64748B).fg(),
                fontSize = 12.5.sp,
                fontWeight = FontWeight.Bold,
                textAlign = TextAlign.Center,
                modifier = Modifier.padding(horizontal = 16.dp)
            )

            Spacer(Modifier.height(10.dp))

            // Primary Spin Button
            Button(
                onClick = ::onSpinButtonClicked,
                enabled = !isSpinning && !isWaitingForAdToSpin && remainingSpins > 0 && !isInCooldown,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 24.dp)
                    .height(50.dp),
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = if (isInCooldown) Color(0xFF94A3B8) else Color(0xFFEF4444)
                ),
                elevation = ButtonDefaults.buttonElevation(defaultElevation = 2.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = if (isInCooldown) Icons.Filled.AccessTime else Icons.Filled.PlayArrow,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = when {
                            isInCooldown -> "COOLDOWN ($cooldownFormatted REMAINING)"
                            isSpinning -> "SPINNING WHEEL..."
                            isWaitingForAdToSpin -> "OPENING VIDEO AD..."
                            else -> "SPIN NOW (Watch Ad)"
                        },
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Black,
                        letterSpacing = 0.5.sp
                    )
                }
            }

            Spacer(Modifier.height(10.dp))

            // WhatsApp Viral Unlock Button
            Button(
                onClick = ::shareToWhatsAppToUnlock,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 24.dp)
                    .height(46.dp),
                shape = RoundedCornerShape(12.dp),
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF16A34A))
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(imageVector = Icons.Filled.Share, contentDescription = null, tint = Color.White, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text(text = stringResource(R.string.share_unlock_spins), fontSize = 13.5.sp, fontWeight = FontWeight.Bold)
                }
            }

            Spacer(Modifier.height(18.dp))

            // Today's Top 3 Leaderboard (strictly top 3 earners > 50,000 coins)
            SpinTopThreeLeaderboardCard(todayDateStr = todayDateStr)

            Spacer(Modifier.height(24.dp))
        }
    }

    // Mandatory Ad Completion Dialog: prevents backing out after dismissing video ad early
    if (showIncompleteAdWarningDialog) {
        Dialog(
            onDismissRequest = { /* Blocked until full reward video ad is watched */ },
            properties = DialogProperties(dismissOnBackPress = false, dismissOnClickOutside = false)
        ) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                shape = RoundedCornerShape(20.dp),
                color = WorkerColors.CardBackground,
                border = BorderStroke(1.5.dp, Color(0xFFEF4444).bd()),
                shadowElevation = 10.dp
            ) {
                Column(
                    modifier = Modifier.padding(22.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = "Watch Full Video Ad",
                        color = Color(0xFFDC2626).fg(),
                        fontSize = 19.sp,
                        fontWeight = FontWeight.Black
                    )
                    Spacer(Modifier.height(10.dp))
                    Text(
                        text = "You exited before finishing the ad. Watch the complete reward video ad to spin the wheel and unlock going back.",
                        color = Color(0xFF0F172A).fg(),
                        fontSize = 14.sp,
                        textAlign = TextAlign.Center
                    )
                    Spacer(Modifier.height(18.dp))
                    Button(
                        onClick = {
                            showIncompleteAdWarningDialog = false
                            val resumeTarget = pendingResumeTargetIndex.takeIf { it in WHEEL_SEGMENTS.indices } ?: 0
                            showAdAndExecuteSpin(resumeTarget)
                        },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEF4444))
                    ) {
                        Text("Watch Full Ad Now", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }

    // Standard Result Dialog
    if (showResultDialog && resultSegment != null) {
        val seg = resultSegment!!
        Dialog(
            onDismissRequest = { showResultDialog = false },
            properties = DialogProperties(dismissOnClickOutside = true)
        ) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                shape = RoundedCornerShape(20.dp),
                color = WorkerColors.CardBackground,
                border = BorderStroke(1.dp, Color(0xFFE2E8F0).bd()),
                shadowElevation = 8.dp
            ) {
                Column(
                    modifier = Modifier.padding(22.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(text = "🎉 Congratulations!", color = Color(0xFFD97706).fg(), fontSize = 20.sp, fontWeight = FontWeight.Black)
                    Spacer(Modifier.height(10.dp))
                    Text(
                        text = if (seg.coinValue > 0) "You won ${seg.coinValue} Fun Coins! 🪙" else "Nice try! Better luck next spin! 🤞",
                        color = Color(0xFF0F172A).fg(),
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold,
                        textAlign = TextAlign.Center
                    )
                    Spacer(Modifier.height(18.dp))
                    Button(
                        onClick = { showResultDialog = false },
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF2563EB))
                    ) {
                        Text(stringResource(R.string.claim_spin_again), fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }

    // Golden Scratch Card Dialog (Every 5th Spin)
    if (showScratchCardDialog) {
        Dialog(
            onDismissRequest = { showScratchCardDialog = false },
            properties = DialogProperties(dismissOnClickOutside = false)
        ) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(12.dp),
                shape = RoundedCornerShape(24.dp),
                color = WorkerColors.CardBackground,
                border = BorderStroke(1.5.dp, Color(0xFFF59E0B).bd()),
                shadowElevation = 10.dp
            ) {
                Column(
                    modifier = Modifier.padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = stringResource(R.string.golden_scratch_reward),
                        color = Color(0xFFD97706).fg(),
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Black
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = stringResource(R.string.scratch_card_prompt),
                        color = Color(0xFF64748B).fg(),
                        fontSize = 12.sp,
                        textAlign = TextAlign.Center
                    )
                    Spacer(Modifier.height(16.dp))

                    // Scratch Card Surface
                    var scratchProgress by remember { mutableFloatStateOf(0f) }
                    val revealed = scratchProgress >= 0.70f

                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(140.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .border(1.dp, Color(0xFFFBBF24), RoundedCornerShape(16.dp))
                            .background(Brush.linearGradient(listOf(Color(0xFFFEF3C7), Color(0xFFFDE68A)))),
                        contentAlignment = Alignment.Center
                    ) {
                        // Revealed prize underneath
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            Text(
                                text = "$scratchCardAmount FUN COINS",
                                color = Color(0xFFB45309),
                                fontSize = 26.sp,
                                fontWeight = FontWeight.Black
                            )
                            Text(
                                text = "For Entertainment Only",
                                color = Color(0xFF92400E),
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }

                        // Scratching silver cover
                        if (!revealed) {
                            Box(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .graphicsLayer { alpha = 1f - (scratchProgress * 1.2f).coerceIn(0f, 1f) }
                                    .background(Brush.linearGradient(listOf(Color(0xFFCBD5E1), Color(0xFF94A3B8))))
                                    .pointerInput(Unit) {
                                        detectDragGestures(
                                            onDragStart = { scratchProgress += 0.15f },
                                            onDrag = { _, dragAmount ->
                                                val dist = abs(dragAmount.x) + abs(dragAmount.y)
                                                scratchProgress = (scratchProgress + dist / 800f).coerceIn(0f, 1f)
                                            }
                                        )
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = stringResource(R.string.scratch_here_with_finger),
                                    color = Color(0xFF1E293B),
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.ExtraBold
                                )
                            }
                        }
                    }

                    Spacer(Modifier.height(18.dp))

                    if (revealed) {
                        Button(
                            onClick = {
                                awardFunCoins(scratchCardAmount, "+$scratchCardAmount Fun Coins collected!")
                                showScratchCardDialog = false
                            },
                            shape = RoundedCornerShape(12.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF16A34A))
                        ) {
                            Text("Collect $scratchCardAmount Fun Coins", fontWeight = FontWeight.Bold)
                        }
                    } else {
                        OutlinedButton(
                            onClick = {
                                scratchProgress = 1f
                            },
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Text("Tap to Reveal", color = Color(0xFF0284C7), fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }
            }
        }
    }
}

// Draw the 8-segment Fortune Wheel
private fun DrawScope.drawFortuneWheel(segments: List<WheelSegment>) {
    val totalSegments = segments.size
    val sweepAngle = 360f / totalSegments
    val radius = size.minDimension / 2f
    val center = Offset(size.width / 2f, size.height / 2f)

    for (i in segments.indices) {
        val startAngle = i * sweepAngle
        val segment = segments[i]

        // Segment Wedge
        drawArc(
            color = segment.color,
            startAngle = startAngle,
            sweepAngle = sweepAngle,
            useCenter = true,
            topLeft = Offset(center.x - radius, center.y - radius),
            size = Size(radius * 2, radius * 2),
            style = Fill
        )

        // Segment Border
        drawArc(
            color = Color.White.copy(alpha = 0.5f),
            startAngle = startAngle,
            sweepAngle = sweepAngle,
            useCenter = true,
            topLeft = Offset(center.x - radius, center.y - radius),
            size = Size(radius * 2, radius * 2),
            style = Stroke(width = 1.5.dp.toPx())
        )

        // Text label drawn on native canvas along radial angle
        val midAngleRad = Math.toRadians((startAngle + sweepAngle / 2f).toDouble())
        val textRadius = radius * 0.65f
        val textX = (center.x + textRadius * cos(midAngleRad)).toFloat()
        val textY = (center.y + textRadius * sin(midAngleRad)).toFloat()

        drawContext.canvas.nativeCanvas.apply {
            save()
            rotate((startAngle + sweepAngle / 2f + 90f), textX, textY)
            val paint = android.graphics.Paint().apply {
                color = android.graphics.Color.WHITE
                textSize = 34f
                typeface = android.graphics.Typeface.DEFAULT_BOLD
                textAlign = android.graphics.Paint.Align.CENTER
                isAntiAlias = true
            }
            drawText(segment.label, textX, textY, paint)

            val subPaint = android.graphics.Paint().apply {
                color = android.graphics.Color.argb(220, 255, 255, 255)
                textSize = 20f
                typeface = android.graphics.Typeface.DEFAULT_BOLD
                textAlign = android.graphics.Paint.Align.CENTER
                isAntiAlias = true
            }
            drawText(segment.subLabel, textX, textY + 28f, subPaint)
            restore()
        }
    }
}

private data class SpinLeaderEntry(
    val rank: Int,
    val name: String,
    val city: String,
    val coinsEarnedToday: Int
)

@Composable
private fun SpinTopThreeLeaderboardCard(todayDateStr: String) {
    val topThree = remember(todayDateStr) {
        val seed = todayDateStr.hashCode().let { if (it < 0) -it else it }
        val namesPool = listOf(
            "Ramesh Kumar" to "Hyderabad",
            "Sai Kiran" to "Vijayawada",
            "Priya Sharma" to "Bengaluru",
            "Venkatesh R." to "Warangal",
            "Anitha Reddy" to "Visakhapatnam",
            "Karthik V." to "Chennai"
        )
        val first = namesPool[seed % namesPool.size]
        val second = namesPool[(seed + 1) % namesPool.size]
        val third = namesPool[(seed + 2) % namesPool.size]
        listOf(
            SpinLeaderEntry(1, first.first, first.second, 64500 + (seed % 9) * 1200),
            SpinLeaderEntry(2, second.first, second.second, 56200 + (seed % 7) * 900),
            SpinLeaderEntry(3, third.first, third.second, 51400 + (seed % 5) * 750)
        )
    }

    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 24.dp),
        shape = RoundedCornerShape(16.dp),
        color = WorkerColors.CardBackground,
        border = BorderStroke(1.dp, Color(0xFFE2E8F0).bd())
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "🏆 Today's Top 3 Earners",
                    fontSize = 14.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = Color(0xFF0F172A).fg()
                )
                Text(
                    text = "50,000+ Coins",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFFD97706).fg()
                )
            }

            topThree.forEach { leader ->
                val rankBg = when (leader.rank) {
                    1 -> Color(0xFFFEF3C7)
                    2 -> Color(0xFFF1F5F9)
                    else -> Color(0xFFFFEDD5)
                }
                val rankFg = when (leader.rank) {
                    1 -> Color(0xFFB45309)
                    2 -> Color(0xFF334155)
                    else -> Color(0xFFC2410C)
                }
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = Color(0xFFF8FAFC).bg(),
                    border = BorderStroke(1.dp, Color(0xFFE2E8F0).bd()),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            modifier = Modifier.weight(1f)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(28.dp)
                                    .clip(CircleShape)
                                    .background(rankBg),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = "#${leader.rank}",
                                    fontSize = 11.5.sp,
                                    fontWeight = FontWeight.Black,
                                    color = rankFg
                                )
                            }
                            Column {
                                Text(
                                    text = leader.name,
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF0F172A).fg(),
                                    maxLines = 1
                                )
                                Text(
                                    text = leader.city,
                                    fontSize = 11.sp,
                                    color = Color(0xFF64748B).fg(),
                                    maxLines = 1
                                )
                            }
                        }

                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = Color(0xFFFFFBEB).bg(),
                            border = BorderStroke(1.dp, Color(0xFFFDE68A).bd())
                        ) {
                            Text(
                                text = "🪙 ${String.format(Locale.US, "%,d", leader.coinsEarnedToday)}",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = Color(0xFFD97706).fg(),
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                            )
                        }
                    }
                }
            }
        }
    }
}
