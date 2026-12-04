package com.example.dutype.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountBalance
import androidx.compose.material.icons.outlined.AccountBalance
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.Spring
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import timber.log.Timber
import androidx.navigation.compose.currentBackStackEntryAsState
import com.dutype.app.R
import com.example.dutype.navigation.Routes
import com.example.dutype.navigation.WorkerBottomRoutes
import com.example.dutype.ui.theme.WorkerColors

/**
 * Airbnb-style Worker Bottom Navigation Bar.
 * - Flat, flush edge-to-edge layout with top hairline divider (0.75.dp)
 * - 4 cleanly positioned tabs: Home, Jobs, My Jobs, Account
 * - Subtle typography (10.5.sp) with #222222 active and #717171 inactive
 * - Lightweight outline vector icons when unselected, solid icons when active
 */
@Composable
fun WorkerBottomBar(
    navController: NavController,
    backgroundColor: Color = Color.White,
    selectedItemColor: Color = Color(0xFF222222),
    unselectedItemColor: Color = Color(0xFF717171),
    modifier: Modifier = Modifier
) {
    val lifecycleOwner = LocalLifecycleOwner.current
    val navBackStackEntry = navController.currentBackStackEntryAsState().value
    val currentRoute = navBackStackEntry?.destination?.route
    var lastNavTime by remember { mutableLongStateOf(0L) }

    data class WorkerNavTab(
        val route: String,
        val title: String,
        val filledIconRes: Int? = null,
        val outlinedIconRes: Int? = null,
        val filledVector: androidx.compose.ui.graphics.vector.ImageVector? = null,
        val outlinedVector: androidx.compose.ui.graphics.vector.ImageVector? = null,
        val isMatchingRoute: (String?) -> Boolean
    )

    val navTabs = listOf(
        WorkerNavTab(
            route = WorkerBottomRoutes.HOME,
            title = stringResource(R.string.bottom_nav_home),
            filledIconRes = R.drawable.ic_airbnb_nav_home_filled,
            outlinedIconRes = R.drawable.ic_airbnb_nav_home,
            isMatchingRoute = { it == WorkerBottomRoutes.HOME }
        ),
        WorkerNavTab(
            route = WorkerBottomRoutes.JOBS,
            title = stringResource(R.string.bottom_nav_jobs),
            filledIconRes = R.drawable.ic_airbnb_nav_explore_filled,
            outlinedIconRes = R.drawable.ic_airbnb_nav_explore,
            isMatchingRoute = {
                it == WorkerBottomRoutes.JOBS ||
                it?.startsWith(Routes.WORKER_ALL_JOBS) == true
            }
        ),
        WorkerNavTab(
            route = WorkerBottomRoutes.GOVT_JOBS,
            title = "Govt Jobs",
            filledVector = Icons.Filled.AccountBalance,
            outlinedVector = Icons.Outlined.AccountBalance,
            isMatchingRoute = { it == WorkerBottomRoutes.GOVT_JOBS || it?.startsWith(Routes.WORKER_GOVT_JOBS) == true }
        ),
        WorkerNavTab(
            route = WorkerBottomRoutes.MY_JOBS,
            title = stringResource(R.string.bottom_nav_my_jobs),
            filledIconRes = R.drawable.ic_airbnb_nav_briefcase_filled,
            outlinedIconRes = R.drawable.ic_airbnb_nav_briefcase,
            isMatchingRoute = { it == WorkerBottomRoutes.MY_JOBS }
        ),
        WorkerNavTab(
            route = WorkerBottomRoutes.PROFILE,
            title = stringResource(R.string.bottom_nav_account),
            filledIconRes = R.drawable.ic_airbnb_nav_profile_filled,
            outlinedIconRes = R.drawable.ic_airbnb_nav_profile,
            isMatchingRoute = {
                it == WorkerBottomRoutes.PROFILE ||
                it?.startsWith("worker_profile") == true
            }
        )
    )

    Surface(
        modifier = modifier.fillMaxWidth(),
        color = backgroundColor,
        shadowElevation = 0.dp,
        tonalElevation = 0.dp
    ) {
        Column(modifier = Modifier.fillMaxWidth()) {
            // Airbnb-style hairline top border
            HorizontalDivider(
                thickness = 0.75.dp,
                color = Color(0xFFEBEBEB)
            )

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .windowInsetsPadding(WindowInsets.navigationBars)
                    .height(58.dp),
                horizontalArrangement = Arrangement.SpaceAround,
                verticalAlignment = Alignment.CenterVertically
            ) {
                navTabs.forEach { tab ->
                    val isSelected = tab.isMatchingRoute(currentRoute)
                    val iconColor = if (isSelected) selectedItemColor else unselectedItemColor
                    val textColor = if (isSelected) selectedItemColor else unselectedItemColor
                    val iconRes = if (isSelected) tab.filledIconRes else tab.outlinedIconRes
                    val iconVec = if (isSelected) tab.filledVector else tab.outlinedVector
                    val iconScale by animateFloatAsState(
                        targetValue = if (isSelected) 1.08f else 1.0f,
                        animationSpec = spring(
                            dampingRatio = Spring.DampingRatioMediumBouncy,
                            stiffness = Spring.StiffnessLow
                        ),
                        label = "tabScale"
                    )

                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .clickable(
                                interactionSource = remember { MutableInteractionSource() },
                                indication = null,
                                onClick = {
                                    val now = System.currentTimeMillis()
                                    if (now - lastNavTime < 400L) return@clickable
                                    if (!lifecycleOwner.lifecycle.currentState.isAtLeast(Lifecycle.State.RESUMED)) {
                                        return@clickable
                                    }
                                    if (tab.isMatchingRoute(currentRoute)) return@clickable
                                    lastNavTime = now
                                    navigateToWorkerTab(navController, tab.route)
                                }
                            ),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            if (iconVec != null) {
                                Icon(
                                    imageVector = iconVec,
                                    contentDescription = tab.title,
                                    tint = iconColor,
                                    modifier = Modifier
                                        .size(23.dp)
                                        .graphicsLayer {
                                            scaleX = iconScale
                                            scaleY = iconScale
                                        }
                                )
                            } else if (iconRes != null) {
                                Icon(
                                    painter = painterResource(id = iconRes),
                                    contentDescription = tab.title,
                                    tint = iconColor,
                                    modifier = Modifier
                                        .size(25.dp)
                                        .graphicsLayer {
                                            scaleX = iconScale
                                            scaleY = iconScale
                                        }
                                )
                            }
                            Spacer(modifier = Modifier.height(3.5.dp))
                            Text(
                                text = tab.title,
                                color = textColor,
                                fontSize = 10.5.sp,
                                fontWeight = if (isSelected) FontWeight.SemiBold else FontWeight.Normal,
                                maxLines = 1
                            )
                        }
                    }
                }
            }
        }
    }
}

/**
 * Switch worker tabs (Home / Jobs / My Jobs / Account) cleanly from the bottom bar.
 */
fun navigateToWorkerTab(navController: NavController, route: String, restoreState: Boolean = true) {
    try {
        if (navController.graph.findNode(route) != null) {
            val startId = navController.graph.findStartDestination().id
            if (route == WorkerBottomRoutes.HOME) {
                if (!navController.popBackStack(startId, inclusive = false, saveState = true)) {
                    navController.navigate(route) { launchSingleTop = true }
                }
                return
            }
            val shouldRestore = restoreState && (route != WorkerBottomRoutes.JOBS)
            navController.navigate(route) {
                popUpTo(startId) { saveState = true }
                launchSingleTop = true
                this.restoreState = shouldRestore
            }
            return
        }
    } catch (e: Exception) {
        Timber.w(e, "navigateToWorkerTab: inner graph navigation check failed for %s", route)
    }

    // Fallback: If route is not in this navController's graph (e.g. called from rootNavController/MainNavGraph):
    try {
        com.example.dutype.navigation.WorkerInnerNavQueue.setPending(route)
        navController.navigate(com.example.dutype.navigation.Routes.WORKER_HOME) {
            launchSingleTop = true
        }
    } catch (e: Exception) {
        Timber.e(e, "navigateToWorkerTab: fallback navigation to WORKER_HOME failed for %s", route)
    }
}
