package com.example.dutype.utils

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import com.google.android.play.core.review.ReviewManagerFactory
import timber.log.Timber

/**
 * Smart Google Play In-App Review Manager.
 *
 * NOTE ON TESTING:
 * Google's In-App Review dialog WILL NOT appear on local debug builds or sideloaded APKs.
 * To test it, you must upload a signed `.aab` to Google Play Console's
 * **Internal Testing** or **Internal App Sharing** track and install the app via Google Play Store.
 */
object AppReviewHelper {

    private const val PREFS_NAME = "app_review_prefs"
    private const val KEY_APP_OPEN_COUNT = "app_open_count"
    private const val KEY_POSITIVE_ACTION_COUNT = "positive_action_count"
    private const val KEY_LAST_REVIEW_PROMPT_TIME = "last_review_prompt_time"

    private const val MIN_APP_OPENS = 3
    private const val MIN_POSITIVE_ACTIONS = 2
    private const val THIRTY_DAYS_MS = 30L * 24L * 60L * 60L * 1000L

    /**
     * Increments `app_open_count` in SharedPreferences. Call once per app launch (e.g., MainActivity.onCreate).
     */
    fun recordAppOpen(context: Context) {
        runCatching {
            val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val current = prefs.getInt(KEY_APP_OPEN_COUNT, 0)
            prefs.edit().putInt(KEY_APP_OPEN_COUNT, current + 1).apply()
        }.onFailure {
            Timber.d(it, "AppReviewHelper.recordAppOpen ignored")
        }
    }

    /**
     * Records a positive user milestone (`positive_action_count`) and triggers the official
     * Google Play In-App Review flow if all anti-spam & quota gates pass:
     *  - app_open_count >= 3
     *  - positive_action_count >= 2
     *  - >= 30 days since last_review_prompt_time
     *
     * Fails silently without any Toast, Snackbar, or pre-screening prompt (Play Policy compliant).
     */
    fun recordPositiveActionAndTryReview(context: Context) {
        runCatching {
            val appContext = context.applicationContext
            val prefs = appContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val opens = prefs.getInt(KEY_APP_OPEN_COUNT, 0)
            val positives = prefs.getInt(KEY_POSITIVE_ACTION_COUNT, 0) + 1
            prefs.edit().putInt(KEY_POSITIVE_ACTION_COUNT, positives).apply()

            if (opens < MIN_APP_OPENS || positives < MIN_POSITIVE_ACTIONS) {
                return
            }

            val now = System.currentTimeMillis()
            val lastPrompt = prefs.getLong(KEY_LAST_REVIEW_PROMPT_TIME, 0L)
            if (lastPrompt > 0L && (now - lastPrompt) < THIRTY_DAYS_MS) {
                return
            }

            val activity = context.findActivity() ?: return
            if (activity.isFinishing || activity.isDestroyed) return

            val reviewManager = ReviewManagerFactory.create(activity)
            reviewManager.requestReviewFlow().addOnCompleteListener { request ->
                runCatching {
                    if (request.isSuccessful) {
                        val reviewInfo = request.result
                        prefs.edit().putLong(KEY_LAST_REVIEW_PROMPT_TIME, System.currentTimeMillis()).apply()
                        reviewManager.launchReviewFlow(activity, reviewInfo)
                    }
                }.onFailure {
                    Timber.d(it, "AppReviewHelper.launchReviewFlow ignored")
                }
            }
        }.onFailure {
            Timber.d(it, "AppReviewHelper.recordPositiveActionAndTryReview ignored")
        }
    }

    private tailrec fun Context.findActivity(): Activity? = when (this) {
        is Activity -> this
        is ContextWrapper -> baseContext.findActivity()
        else -> null
    }
}
