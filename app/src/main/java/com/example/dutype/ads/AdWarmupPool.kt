package com.example.dutype.ads

import android.content.Context
import android.content.MutableContextWrapper
import android.os.Handler
import android.os.Looper
import android.view.ViewGroup
import com.google.android.gms.ads.AdListener
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.AdSize
import com.google.android.gms.ads.AdView
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.rewarded.RewardedAd
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback
import timber.log.Timber
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.ConcurrentLinkedQueue
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Industry-standard AdMob Pre-Warming & Ad Pool Manager.
 *
 * Pre-loads Banner, Medium-Rectangle (Video/Rich Media), and Rewarded ads immediately
 * after MobileAds initialization using MutableContextWrapper(applicationContext), so:
 *  1. Screens display already-loaded ads in ~0ms instead of waiting 3-5s on network.
 *  2. Consuming a pooled ad automatically triggers background replenishment for the next screen.
 *  3. Activity contexts are never leaked (swapped on attach, reset on detach).
 */
object AdWarmupPool {

    private const val MAX_POOL_PER_KEY = 2
    private const val REWARDED_POOL_TARGET = 1

    private data class PoolKey(val adUnitId: String, val isMediumRectangle: Boolean)

    private val mainHandler = Handler(Looper.getMainLooper())
    private val readyAdViews = ConcurrentHashMap<PoolKey, ConcurrentLinkedQueue<AdView>>()
    private val inFlightBannerLoads = ConcurrentHashMap<PoolKey, Int>()

    @Volatile
    private var appContext: Context? = null

    @Volatile
    private var preloadedRewardedAd: RewardedAd? = null
    private val isRewardedLoading = AtomicBoolean(false)
    private val isWarmed = AtomicBoolean(false)

    /**
     * Called once right after MobileAds.initialize() completes.
     * Pre-warms the highest-traffic placements so they render instantaneously.
     */
    fun warmAll(context: Context) {
        val appCtx = context.applicationContext
        appContext = appCtx
        if (!isWarmed.compareAndSet(false, true)) return

        mainHandler.post {
            // 1. Pre-warm high-revenue Video/MREC ads (JobDescription, GovtJobs, GovtJobDetail, SpinAndWin)
            preloadAdView(appCtx, AdMobConfig.EARNINGS_AD_UNIT_ID, isMediumRectangle = true)
            // 2. Pre-warm In-Feed / Pre-Map adaptive banners
            preloadAdView(appCtx, AdMobConfig.BANNER_AD_UNIT_ID, isMediumRectangle = false)
            // 3. Pre-warm Post-Action / Success MREC
            preloadAdView(appCtx, AdMobConfig.SUCCESS_AD_UNIT_ID, isMediumRectangle = true)
            // 4. Pre-warm Rewarded Video Ad for Spin & Win
            preloadRewardedAd(appCtx, AdMobConfig.REWARDED_AD_UNIT_ID)
        }
    }

    private fun queueFor(key: PoolKey): ConcurrentLinkedQueue<AdView> {
        return readyAdViews.getOrPut(key) { ConcurrentLinkedQueue() }
    }

    /**
     * Pops an already-loaded AdView from the pool (0ms render), attaches the current UI context,
     * and immediately replenishes the pool in the background. Returns null if pool is empty.
     */
    fun acquireAdView(
        uiContext: Context,
        adUnitId: String,
        isMediumRectangle: Boolean
    ): AdView? {
        appContext = uiContext.applicationContext
        val key = PoolKey(adUnitId, isMediumRectangle)
        val queue = readyAdViews[key]
        val adView = queue?.poll()

        // Always keep the pool topped up for the next card/screen
        preloadAdView(uiContext.applicationContext, adUnitId, isMediumRectangle)

        if (adView != null) {
            (adView.parent as? ViewGroup)?.removeView(adView)
            (adView.context as? MutableContextWrapper)?.baseContext = uiContext
            Timber.d("⚡ AdWarmupPool HIT: $adUnitId (mrec=$isMediumRectangle)")
        }
        return adView
    }

    /**
     * Detaches an AdView from its parent and resets its MutableContextWrapper baseContext
     * back to applicationContext to prevent Activity leaks.
     */
    fun releaseAdView(adView: AdView) {
        runCatching {
            (adView.parent as? ViewGroup)?.removeView(adView)
            val appCtx = appContext
            if (appCtx != null) {
                (adView.context as? MutableContextWrapper)?.baseContext = appCtx
            }
            adView.destroy()
        }
    }

    fun preloadAdView(
        context: Context,
        adUnitId: String,
        isMediumRectangle: Boolean
    ) {
        val appCtx = context.applicationContext
        appContext = appCtx
        val key = PoolKey(adUnitId, isMediumRectangle)
        val queue = queueFor(key)
        val inFlight = inFlightBannerLoads[key] ?: 0
        if (queue.size + inFlight >= MAX_POOL_PER_KEY) return

        inFlightBannerLoads[key] = inFlight + 1
        mainHandler.post {
            runCatching {
                val wrapper = MutableContextWrapper(appCtx)
                val adView = AdView(wrapper).apply {
                    layoutParams = ViewGroup.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.WRAP_CONTENT
                    )
                    this.adUnitId = adUnitId
                    val size = if (isMediumRectangle) {
                        AdSize.MEDIUM_RECTANGLE
                    } else {
                        getAdaptiveBannerAdSize(appCtx, 32)
                    }
                    setAdSize(size)
                    adListener = object : AdListener() {
                        override fun onAdLoaded() {
                            decrementInFlight(key)
                            if (queue.size < MAX_POOL_PER_KEY) {
                                queue.offer(this@apply)
                                Timber.d("✅ AdWarmupPool READY: $adUnitId (mrec=$isMediumRectangle, pool=${queue.size})")
                            } else {
                                destroy()
                            }
                        }

                        override fun onAdFailedToLoad(error: LoadAdError) {
                            if (isMediumRectangle) {
                                // Fallback to adaptive banner on the same AdView before giving up
                                setAdSize(getAdaptiveBannerAdSize(appCtx, 32))
                                adListener = object : AdListener() {
                                    override fun onAdLoaded() {
                                        decrementInFlight(key)
                                        if (queue.size < MAX_POOL_PER_KEY) {
                                            queue.offer(this@apply)
                                        } else {
                                            destroy()
                                        }
                                    }

                                    override fun onAdFailedToLoad(err: LoadAdError) {
                                        decrementInFlight(key)
                                        Timber.d("AdWarmupPool fallback failed ($adUnitId): ${err.message}")
                                        destroy()
                                    }
                                }
                                loadAd(AdRequest.Builder().build())
                            } else {
                                decrementInFlight(key)
                                Timber.d("AdWarmupPool failed ($adUnitId): ${error.message}")
                                destroy()
                            }
                        }
                    }
                }
                adView.loadAd(AdRequest.Builder().build())
            }.onFailure {
                decrementInFlight(key)
            }
        }
    }

    private fun decrementInFlight(key: PoolKey) {
        val curr = inFlightBannerLoads[key] ?: 0
        inFlightBannerLoads[key] = (curr - 1).coerceAtLeast(0)
    }

    /**
     * Pre-loads a RewardedAd into memory for instant Spin & Win playback.
     */
    fun preloadRewardedAd(
        context: Context,
        adUnitId: String = AdMobConfig.REWARDED_AD_UNIT_ID
    ) {
        val appCtx = context.applicationContext
        appContext = appCtx
        if (preloadedRewardedAd != null || !isRewardedLoading.compareAndSet(false, true)) return

        mainHandler.post {
            RewardedAd.load(
                appCtx,
                adUnitId,
                AdRequest.Builder().build(),
                object : RewardedAdLoadCallback() {
                    override fun onAdLoaded(ad: RewardedAd) {
                        isRewardedLoading.set(false)
                        preloadedRewardedAd = ad
                        Timber.d("⚡ AdWarmupPool RewardedAd READY")
                    }

                    override fun onAdFailedToLoad(error: LoadAdError) {
                        isRewardedLoading.set(false)
                        Timber.w("AdWarmupPool RewardedAd failed: ${error.message}")
                    }
                }
            )
        }
    }

    /**
     * Pops the preloaded RewardedAd (if ready) and immediately triggers background replenishment.
     */
    fun acquireRewardedAd(
        context: Context,
        adUnitId: String = AdMobConfig.REWARDED_AD_UNIT_ID
    ): RewardedAd? {
        val ad = preloadedRewardedAd
        preloadedRewardedAd = null
        preloadRewardedAd(context, adUnitId)
        return ad
    }
}
