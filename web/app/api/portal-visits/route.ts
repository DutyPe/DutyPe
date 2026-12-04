import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminDb } from "@/lib/firebase/admin-server";
import { checkIpRateLimit, RateLimitTiers } from "@/lib/security/admin-rate-limiter";

export const runtime = "nodejs";

const ALLOWED_SITES = new Set([
  "jobs.dutype.in",
  "govtjobsalerts.dutype.in",
  "jobalerts.dutype.in",
  "dutype.in",
  "dutype.in/govtjobsalerts",
  "dutype.in/jobalerts"
]);

function getCorsHeaders(origin: string | null): Record<string, string> {
  const allowOrigin =
    origin &&
    /^https:\/\/([a-z0-9-]+\.)?dutype\.in$|^https:\/\/dutype-[a-z0-9-]+\.web\.app$/i.test(origin)
      ? origin
      : "https://jobs.dutype.in";

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request.headers.get("origin"))
  });
}

export async function POST(request: NextRequest) {
  const cors = getCorsHeaders(request.headers.get("origin"));
  const rateLimit = checkIpRateLimit(request, RateLimitTiers.GENERAL);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Rate limited" }, { status: 429, headers: cors });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as { site?: string; pagePath?: string };
    const rawSite = String(body.site || "jobs.dutype.in").trim().toLowerCase();
    const siteKey = ALLOWED_SITES.has(rawSite) ? rawSite : "jobs.dutype.in";
    const safeDocId = siteKey.replace(/[^a-z0-9.-]/g, "_");
    const today = new Date().toISOString().slice(0, 10);

    const db = getFirebaseAdminDb();
    await db
      .collection("portal_analytics")
      .doc(safeDocId)
      .set(
        {
          site: siteKey,
          totalViews: FieldValue.increment(1),
          [`days.${today}`]: FieldValue.increment(1),
          lastVisitedAt: FieldValue.serverTimestamp(),
          lastPath: String(body.pagePath || "/").slice(0, 120)
        },
        { merge: true }
      );

    return NextResponse.json({ ok: true, site: siteKey }, { status: 200, headers: cors });
  } catch (err) {
    console.error("portal-visits POST failed:", err);
    return NextResponse.json({ ok: false }, { status: 500, headers: cors });
  }
}

export async function GET(request: NextRequest) {
  const cors = getCorsHeaders(request.headers.get("origin"));
  try {
    const db = getFirebaseAdminDb();
    const snap = await db.collection("portal_analytics").get();
    const today = new Date().toISOString().slice(0, 10);

    const portals = snap.docs.map((doc) => {
      const data = doc.data() || {};
      const days = (data.days as Record<string, number> | undefined) || {};
      const sortedDays = Object.entries(days)
        .sort((a, b) => b[0].localeCompare(a[0]))
        .slice(0, 14);
      return {
        site: String(data.site || doc.id),
        totalViews: Number(data.totalViews || 0),
        todayViews: Number(days[today] || 0),
        lastPath: String(data.lastPath || "/"),
        recentDays: Object.fromEntries(sortedDays)
      };
    });

    return NextResponse.json({ ok: true, today, portals }, { status: 200, headers: cors });
  } catch (err) {
    console.error("portal-visits GET failed:", err);
    return NextResponse.json({ ok: false, portals: [] }, { status: 500, headers: cors });
  }
}
