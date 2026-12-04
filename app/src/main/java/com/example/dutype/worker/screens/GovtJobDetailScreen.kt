package com.example.dutype.worker.screens

import android.content.Intent
import android.net.Uri
import android.widget.Toast
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.OpenInNew
import androidx.compose.material.icons.filled.AccountBalance
import androidx.compose.material.icons.filled.CalendarToday
import androidx.compose.material.icons.filled.Description
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Payments
import androidx.compose.material.icons.filled.School
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.example.dutype.ads.AdMobConfig
import com.example.dutype.ads.DutyPeVideoAdCard
import com.example.dutype.ads.rememberDutyPeVideoAd
import com.example.dutype.ui.theme.WorkerColors
import com.example.dutype.ui.theme.bd
import com.example.dutype.ui.theme.bg
import com.example.dutype.ui.theme.fg
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.ConcurrentHashMap

data class GovtJobItem(
    val id: String,
    val slug: String,
    val title: String,
    val postName: String = "",
    val board: String,
    val vacancies: String,
    val state: String,
    val category: String,
    val qualification: String,
    val lastDate: String,
    val postDate: String = "",
    val applyUrl: String,
    val officialApplyUrl: String = "",
    val notificationPdfUrl: String = "",
    val summary: String = "",
    val salaryText: String = "",
    val ageLimitText: String = "",
    val feeGeneralText: String = "",
    val feeScStText: String = "",
    val selectionProcess: List<String> = emptyList(),
    val howToApply: List<String> = emptyList()
)

object GovtJobCache {
    private val map = ConcurrentHashMap<String, GovtJobItem>()

    fun putAll(items: List<GovtJobItem>) {
        items.forEach { map[it.id] = it }
    }

    fun get(id: String): GovtJobItem? = map[id]

    fun parseFromJson(o: JSONObject, index: Int): GovtJobItem {
        val slug = o.optString("slug")
        val importantLinks = o.optJSONObject("importantLinks")
        val ageObj = o.optJSONObject("ageLimit")
        val feeObj = o.optJSONObject("applicationFee")

        val minAge = ageObj?.optString("minAge").orEmpty()
        val maxAge = ageObj?.optString("maxAge").orEmpty()
        val ageNote = ageObj?.optString("relaxationNote").orEmpty()
        val ageSummary = listOfNotNull(
            if (minAge.isNotBlank() && maxAge.isNotBlank()) "$minAge – $maxAge" else minAge.ifBlank { maxAge }.ifBlank { null },
            ageNote.ifBlank { null }
        ).joinToString(" · ")

        fun jsonArrayToList(key: String): List<String> {
            val arr = o.optJSONArray(key) ?: return emptyList()
            val list = ArrayList<String>(arr.length())
            for (i in 0 until arr.length()) {
                val s = arr.optString(i).trim()
                if (s.isNotBlank()) list.add(s)
            }
            return list
        }

        val portalUrl = if (slug.isNotBlank()) "https://jobs.dutype.in/jobs/$slug" else "https://jobs.dutype.in/"
        val rawApplyOnline = importantLinks?.optString("applyOnline").orEmpty()
        val safeApplyOnline = if (rawApplyOnline.startsWith("http://")) {
            rawApplyOnline.replaceFirst("http://", "https://")
        } else {
            rawApplyOnline
        }

        return GovtJobItem(
            id = o.optString("id", "govt_$index"),
            slug = slug,
            title = o.optString("title").ifBlank { o.optString("postName") },
            postName = o.optString("postName"),
            board = o.optString("shortBoard").ifBlank { o.optString("recruitmentBoard", "Govt Board") },
            vacancies = o.optString("totalVacancies", "Official Notice"),
            state = o.optString("state", "All India"),
            category = o.optString("category", "All India Govt Jobs"),
            qualification = o.optString("qualification", "Check Notification"),
            lastDate = o.optString("lastDate", "See Notice"),
            postDate = o.optString("postDate"),
            applyUrl = portalUrl,
            officialApplyUrl = safeApplyOnline.ifBlank { portalUrl },
            notificationPdfUrl = importantLinks?.optString("officialNotificationPdf").orEmpty(),
            summary = o.optString("summary"),
            salaryText = o.optString("salaryText"),
            ageLimitText = ageSummary,
            feeGeneralText = feeObj?.optString("generalObc").orEmpty(),
            feeScStText = feeObj?.optString("scStPwd").orEmpty(),
            selectionProcess = jsonArrayToList("selectionProcess"),
            howToApply = jsonArrayToList("howToApply")
        )
    }
}

@Composable
fun GovtJobDetailScreen(
    jobId: String,
    navController: NavController
) {
    val context = LocalContext.current
    val decodedId = remember(jobId) { Uri.decode(jobId) }
    var job by remember(decodedId) { mutableStateOf(GovtJobCache.get(decodedId)) }
    var isLoading by remember(decodedId) { mutableStateOf(job == null) }

    // Pre-warmed high-revenue Video Ad at the very top of GovtJobDetailScreen (0ms via AdWarmupPool)
    val prewarmedVideoAd = rememberDutyPeVideoAd(adUnitId = AdMobConfig.EARNINGS_AD_UNIT_ID)

    LaunchedEffect(decodedId) {
        if (job == null) {
            val fetched = withContext(Dispatchers.IO) {
                runCatching {
                    val conn = (URL("https://jobs.dutype.in/jobs-feed.json").openConnection() as HttpURLConnection).apply {
                        connectTimeout = 9000
                        readTimeout = 9000
                        setRequestProperty("Accept", "application/json")
                    }
                    val raw = conn.inputStream.bufferedReader().use { it.readText() }
                    val arr = JSONArray(raw)
                    var match: GovtJobItem? = null
                    val parsedList = ArrayList<GovtJobItem>(arr.length().coerceAtMost(80))
                    for (i in 0 until arr.length().coerceAtMost(80)) {
                        val item = GovtJobCache.parseFromJson(arr.getJSONObject(i), i)
                        parsedList.add(item)
                        if (item.id == decodedId || item.slug == decodedId) {
                            match = item
                        }
                    }
                    GovtJobCache.putAll(parsedList)
                    match
                }.getOrNull()
            }
            job = fetched
            isLoading = false
        }
    }

    fun openInBrowser(url: String) {
        runCatching {
            val safeUrl = if (url.startsWith("http://")) url.replaceFirst("http://", "https://") else url
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(safeUrl))
            context.startActivity(intent)
        }.onFailure {
            Toast.makeText(context, "Could not open application link", Toast.LENGTH_SHORT).show()
        }
    }

    Scaffold(
        modifier = Modifier.fillMaxSize(),
        containerColor = WorkerColors.ScreenBackground,
        topBar = {
            Surface(
                color = Color.White.bg(),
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
                        .padding(horizontal = 12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconButton(
                        onClick = { navController.popBackStack() },
                        modifier = Modifier
                            .size(38.dp)
                            .clip(CircleShape)
                            .background(Color(0xFFF1F5F9).bg())
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back",
                            tint = Color(0xFF0F172A).fg()
                        )
                    }
                    Spacer(Modifier.width(12.dp))
                    Text(
                        text = "Govt Job Details",
                        fontSize = 17.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF0F172A).fg(),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f)
                    )
                }
            }
        },
        bottomBar = {
            val currentJob = job
            if (currentJob != null) {
                Surface(
                    color = Color.White.bg(),
                    shadowElevation = 8.dp,
                    border = BorderStroke(0.5.dp, Color(0xFFE2E8F0).bd()),
                    modifier = Modifier
                        .fillMaxWidth()
                        .navigationBarsPadding()
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 16.dp, vertical = 12.dp),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        if (currentJob.notificationPdfUrl.isNotBlank()) {
                            OutlinedButton(
                                onClick = { openInBrowser(currentJob.notificationPdfUrl) },
                                shape = RoundedCornerShape(12.dp),
                                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
                                border = BorderStroke(1.dp, Color(0xFFCBD5E1).bd())
                            ) {
                                Icon(Icons.Filled.Description, null, tint = Color(0xFF0F172A).fg(), modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(6.dp))
                                Text("PDF", color = Color(0xFF0F172A).fg(), fontWeight = FontWeight.Bold, fontSize = 13.sp)
                            }
                        }

                        Button(
                            onClick = { openInBrowser(currentJob.applyUrl) },
                            modifier = Modifier
                                .weight(1f)
                                .height(48.dp),
                            shape = RoundedCornerShape(12.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF2563EB))
                        ) {
                            Text("Apply Now", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 14.5.sp)
                            Spacer(Modifier.width(8.dp))
                            Icon(Icons.AutoMirrored.Filled.OpenInNew, null, tint = Color.White, modifier = Modifier.size(16.dp))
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
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            // High-revenue AdMob Video Ad right at the TOP of the Govt Job Detail screen
            DutyPeVideoAdCard(prewarmedAdView = prewarmedVideoAd)

            if (isLoading) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 32.dp),
                    contentAlignment = Alignment.Center
                ) {
                    CircularProgressIndicator(color = Color(0xFF2563EB))
                }
            } else {
                val item = job
                if (item == null) {
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color.White.bg(),
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0).bd()),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(20.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Text(
                                text = "Job details unavailable offline",
                                fontWeight = FontWeight.Bold,
                                fontSize = 15.sp,
                                color = Color(0xFF0F172A).fg()
                            )
                            Button(
                                onClick = { openInBrowser("https://jobs.dutype.in/") },
                                shape = RoundedCornerShape(10.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF2563EB))
                            ) {
                                Text("Open Official Portal", color = Color.White, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                } else {
                    // Header Card
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = Color.White.bg(),
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0).bd()),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Surface(
                                    shape = RoundedCornerShape(6.dp),
                                    color = Color(0xFFEFF6FF).bg(),
                                    modifier = Modifier.weight(1f, fill = false)
                                ) {
                                    Text(
                                        text = item.category,
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color(0xFF1D4ED8).fg(),
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                    )
                                }
                                Spacer(Modifier.width(8.dp))
                                Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFFECFDF5).bg()) {
                                    Text(
                                        text = item.vacancies,
                                        fontSize = 11.5.sp,
                                        fontWeight = FontWeight.ExtraBold,
                                        color = Color(0xFF047857).fg(),
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                    )
                                }
                            }

                            Text(
                                text = item.title,
                                fontSize = 18.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = Color(0xFF0F172A).fg()
                            )

                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Icon(Icons.Filled.AccountBalance, null, tint = Color(0xFF2563EB), modifier = Modifier.size(16.dp))
                                Text(
                                    text = item.board,
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = Color(0xFF334155).fg()
                                )
                            }

                            HorizontalDivider(color = Color(0xFFF1F5F9).bd())

                            DetailInfoRow(icon = Icons.Filled.LocationOn, iconTint = Color(0xFFDC2626), label = "Location / State", value = item.state)
                            DetailInfoRow(icon = Icons.Filled.CalendarToday, iconTint = Color(0xFFD97706), label = "Last Date to Apply", value = item.lastDate)
                            DetailInfoRow(icon = Icons.Filled.School, iconTint = Color(0xFF2563EB), label = "Qualification", value = item.qualification)
                            if (item.salaryText.isNotBlank()) {
                                DetailInfoRow(icon = Icons.Filled.Payments, iconTint = Color(0xFF059669), label = "Salary / Pay Scale", value = item.salaryText)
                            }
                        }
                    }

                    if (item.summary.isNotBlank()) {
                        DetailSectionCard(title = "Overview") {
                            Text(
                                text = item.summary,
                                fontSize = 13.5.sp,
                                lineHeight = 20.sp,
                                color = Color(0xFF334155).fg()
                            )
                        }
                    }

                    if (item.ageLimitText.isNotBlank() || item.feeGeneralText.isNotBlank()) {
                        DetailSectionCard(title = "Eligibility & Fee Details") {
                            if (item.ageLimitText.isNotBlank()) {
                                Text(
                                    text = "Age Limit: ${item.ageLimitText}",
                                    fontSize = 13.sp,
                                    color = Color(0xFF334155).fg()
                                )
                            }
                            if (item.feeGeneralText.isNotBlank() || item.feeScStText.isNotBlank()) {
                                Text(
                                    text = "Application Fee: General/OBC: ${item.feeGeneralText.ifBlank { "See Notice" }} · SC/ST/PwD: ${item.feeScStText.ifBlank { "As per norms" }}",
                                    fontSize = 13.sp,
                                    color = Color(0xFF334155).fg()
                                )
                            }
                        }
                    }

                    if (item.selectionProcess.isNotEmpty()) {
                        DetailSectionCard(title = "Selection Process") {
                            item.selectionProcess.forEachIndexed { i, step ->
                                Text(
                                    text = "${i + 1}. $step",
                                    fontSize = 13.sp,
                                    lineHeight = 19.sp,
                                    color = Color(0xFF334155).fg()
                                )
                            }
                        }
                    }

                    if (item.howToApply.isNotEmpty()) {
                        DetailSectionCard(title = "How to Apply") {
                            item.howToApply.forEachIndexed { i, step ->
                                Text(
                                    text = "${i + 1}. $step",
                                    fontSize = 13.sp,
                                    lineHeight = 19.sp,
                                    color = Color(0xFF334155).fg()
                                )
                            }
                        }
                    }

                    Spacer(Modifier.height(16.dp))
                }
            }
        }
    }
}

@Composable
private fun DetailInfoRow(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    iconTint: Color,
    label: String,
    value: String
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.Top,
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Icon(icon, null, tint = iconTint, modifier = Modifier.padding(top = 2.dp).size(16.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(text = label, fontSize = 11.sp, color = Color(0xFF64748B).fg(), fontWeight = FontWeight.Medium)
            Text(text = value, fontSize = 13.sp, color = Color(0xFF0F172A).fg(), fontWeight = FontWeight.SemiBold)
        }
    }
}

@Composable
private fun DetailSectionCard(
    title: String,
    content: @Composable () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(14.dp),
        color = Color.White.bg(),
        border = BorderStroke(1.dp, Color(0xFFE2E8F0).bd()),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(
                text = title,
                fontSize = 15.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF0F172A).fg()
            )
            content()
        }
    }
}
