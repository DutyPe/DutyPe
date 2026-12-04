package com.example.dutype.worker.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.AccountBalance
import androidx.compose.material.icons.filled.CalendarToday
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedTextField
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.example.dutype.ads.AdMobConfig
import com.example.dutype.ads.DutyPeInFeedAdCard
import com.example.dutype.ads.DutyPeVideoAdCard
import com.example.dutype.ads.rememberDutyPeVideoAd
import com.example.dutype.navigation.Routes
import com.example.dutype.ui.theme.WorkerColors
import com.example.dutype.ui.theme.bd
import com.example.dutype.ui.theme.bg
import com.example.dutype.ui.theme.fg
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import java.net.HttpURLConnection
import java.net.URL

private val DEFAULT_GOVT_JOBS = listOf(
    GovtJobItem(
        id = "rrc-nr",
        slug = "rrc-northern-railway-sports-person-21-posts",
        title = "RRC Northern Railway Sports Quota Recruitment 2026 — 21 Posts",
        board = "Northern Railway",
        vacancies = "21 Posts",
        state = "All India",
        category = "Railway Jobs",
        qualification = "12th Pass / Graduate",
        lastDate = "30-12-2026",
        applyUrl = "https://jobs.dutype.in/jobs/rrc-northern-railway-sports-person-21-posts"
    ),
    GovtJobItem(
        id = "manuu-ts",
        slug = "ts-manuu-recruitment-2026-3-driver-cum-mts-posts",
        title = "MANUU Hyderabad Recruitment 2026 — Driver-cum-MTS",
        board = "MANUU (Hyderabad)",
        vacancies = "3 Posts",
        state = "Telangana",
        category = "State Govt (TS / AP)",
        qualification = "10th / ITI",
        lastDate = "07-12-2026",
        applyUrl = "https://jobs.dutype.in/jobs/ts-manuu-recruitment-2026-3-driver-cum-mts-posts"
    ),
    GovtJobItem(
        id = "gds-portal",
        slug = "",
        title = "Browse All 290+ All-India & State Govt Notifications",
        board = "DutyPe Govt Portal",
        vacancies = "290+ Active",
        state = "All India",
        category = "All India Govt Jobs",
        qualification = "10th, 12th, ITI, Diploma, Graduate",
        lastDate = "Updated Daily",
        applyUrl = "https://jobs.dutype.in/"
    )
)

private val GOVT_CATEGORIES = listOf(
    "All",
    "All India Govt Jobs",
    "State Govt (TS / AP)",
    "Bank Jobs",
    "Railway Jobs",
    "10th / 12th Pass",
    "Admit Cards",
    "Results"
)

@Composable
fun WorkerGovtJobsScreen(
    navController: NavController
) {
    var jobs by remember {
        GovtJobCache.putAll(DEFAULT_GOVT_JOBS)
        mutableStateOf(DEFAULT_GOVT_JOBS)
    }
    var isLoading by remember { mutableStateOf(true) }
    var searchQuery by remember { mutableStateOf("") }
    var selectedCategory by remember { mutableStateOf("All") }

    // Pre-warm the exact high-revenue Video Ad unit used in GovtJobDetailScreen (0ms via AdWarmupPool)
    val prewarmedVideoAd = rememberDutyPeVideoAd(adUnitId = AdMobConfig.EARNINGS_AD_UNIT_ID)

    LaunchedEffect(Unit) {
        val fetched = withContext(Dispatchers.IO) {
            runCatching {
                val conn = (URL("https://jobs.dutype.in/jobs-feed.json").openConnection() as HttpURLConnection).apply {
                    connectTimeout = 9000
                    readTimeout = 9000
                    setRequestProperty("Accept", "application/json")
                }
                val raw = conn.inputStream.bufferedReader().use { it.readText() }
                val arr = JSONArray(raw)
                val out = ArrayList<GovtJobItem>(arr.length().coerceAtMost(80))
                for (i in 0 until arr.length().coerceAtMost(80)) {
                    out.add(GovtJobCache.parseFromJson(arr.getJSONObject(i), i))
                }
                GovtJobCache.putAll(out)
                out
            }.getOrNull()
        }
        if (!fetched.isNullOrEmpty()) {
            jobs = fetched
        }
        isLoading = false
    }

    val filtered = remember(jobs, searchQuery, selectedCategory) {
        val q = searchQuery.trim().lowercase()
        jobs.filter { item ->
            val catOk = selectedCategory == "All" || item.category.equals(selectedCategory, ignoreCase = true)
            val queryOk = q.isBlank() ||
                item.title.lowercase().contains(q) ||
                item.board.lowercase().contains(q) ||
                item.state.lowercase().contains(q) ||
                item.qualification.lowercase().contains(q)
            catOk && queryOk
        }
    }

    fun openJobDetails(job: GovtJobItem) {
        GovtJobCache.putAll(listOf(job))
        navController.navigate(Routes.govtJobDetailRoute(job.id))
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WorkerColors.ScreenBackground)
    ) {
        // Clean, professional white top bar (no blue background, no portal button/URL clutter)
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
                    .padding(horizontal = 16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(34.dp)
                        .clip(CircleShape)
                        .background(Color(0xFFEFF6FF).bg()),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Filled.AccountBalance,
                        contentDescription = null,
                        tint = Color(0xFF2563EB),
                        modifier = Modifier.size(18.dp)
                    )
                }
                Text(
                    text = "Govt Jobs",
                    color = Color(0xFF0F172A).fg(),
                    fontSize = 18.sp,
                    fontWeight = FontWeight.ExtraBold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f)
                )
            }
        }

        // Search & Category Chips
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color.White.bg())
                .padding(horizontal = 16.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { searchQuery = it },
                placeholder = {
                    Text(
                        "Search Railway, SSC, TSPSC, Bank, State...",
                        fontSize = 13.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                },
                leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null, modifier = Modifier.size(18.dp)) },
                singleLine = true,
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            )

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                GOVT_CATEGORIES.forEach { cat ->
                    FilterChip(
                        selected = selectedCategory == cat,
                        onClick = { selectedCategory = cat },
                        label = { Text(cat, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, maxLines = 1) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = Color(0xFF2563EB),
                            selectedLabelColor = Color.White
                        )
                    )
                }
            }
        }

        if (isLoading && jobs == DEFAULT_GOVT_JOBS) {
            Box(modifier = Modifier.fillMaxWidth().padding(12.dp), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(modifier = Modifier.size(22.dp), strokeWidth = 2.dp, color = Color(0xFF2563EB))
            }
        }

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 105.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            // High-revenue AdMob Video Card right at top of Govt Jobs listing
            item(key = "govt_top_video_ad") {
                DutyPeVideoAdCard(prewarmedAdView = prewarmedVideoAd)
            }

            itemsIndexed(filtered, key = { _, item -> item.id }) { idx, job ->
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { openJobDetails(job) },
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White.bg()),
                    border = BorderStroke(1.dp, Color(0xFFE2E8F0).bd())
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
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
                                    text = job.board,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF1D4ED8).fg(),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                )
                            }
                            Spacer(Modifier.width(8.dp))
                            Surface(
                                shape = RoundedCornerShape(6.dp),
                                color = Color(0xFFECFDF5).bg()
                            ) {
                                Text(
                                    text = job.vacancies,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = Color(0xFF047857).fg(),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                )
                            }
                        }

                        Text(
                            text = job.title,
                            fontSize = 14.5.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF0F172A).fg(),
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis
                        )

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(
                                modifier = Modifier.weight(1f, fill = false),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Icon(Icons.Filled.LocationOn, null, tint = Color(0xFFDC2626), modifier = Modifier.size(14.dp))
                                Text(
                                    text = job.state,
                                    fontSize = 11.5.sp,
                                    color = Color(0xFF475569).fg(),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Icon(Icons.Filled.CalendarToday, null, tint = Color(0xFFD97706), modifier = Modifier.size(13.dp))
                                Text(
                                    text = "Last: ${job.lastDate}",
                                    fontSize = 11.5.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = Color(0xFFB91C1C).fg(),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }

                        Text(
                            text = "Eligibility: ${job.qualification}",
                            fontSize = 11.5.sp,
                            color = Color(0xFF64748B).fg(),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )

                        Button(
                            onClick = { openJobDetails(job) },
                            modifier = Modifier.fillMaxWidth().padding(top = 4.dp),
                            shape = RoundedCornerShape(10.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF2563EB))
                        ) {
                            Text(
                                text = "View Details & Apply",
                                color = Color.White,
                                fontWeight = FontWeight.Bold,
                                fontSize = 12.5.sp,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Spacer(Modifier.width(6.dp))
                            Icon(Icons.AutoMirrored.Filled.ArrowForward, null, tint = Color.White, modifier = Modifier.size(15.dp))
                        }
                    }
                }

                // Video ad & banner cadence inside Govt Jobs feed
                if ((idx + 1) % 6 == 0) {
                    if ((idx + 1) % 12 == 0) {
                        DutyPeVideoAdCard()
                    } else {
                        DutyPeInFeedAdCard()
                    }
                }
            }
        }
    }
}
