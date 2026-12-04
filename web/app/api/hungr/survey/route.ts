import { NextRequest, NextResponse } from "next/server";
import { Timestamp } from "firebase-admin/firestore";
import { getFirebaseAdminDb } from "@/lib/firebase/admin-server";
import { checkIpRateLimit, RateLimitTiers } from "@/lib/security/admin-rate-limiter";

export const runtime = "nodejs";

function sanitizePhone(raw: unknown): string {
  let digits = String(raw ?? "").replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 11) digits = digits.slice(1);
  if (digits.startsWith("91") && digits.length === 12) digits = digits.slice(2);
  if (!/^[6-9]\d{9}$/.test(digits)) return "";
  return `+91${digits}`;
}

export async function POST(request: NextRequest) {
  const rateLimit = checkIpRateLimit(request, RateLimitTiers.AUTH_SESSION);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rateLimit.resetSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(rateLimit.resetSeconds) } }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;

    const name = String(body.name ?? "").trim().slice(0, 80);
    const rawPhone = String(body.phone ?? "").trim();
    const phone = sanitizePhone(rawPhone);

    if (!phone) {
      return NextResponse.json({ error: "Please provide a valid 10-digit Indian mobile number." }, { status: 400 });
    }

    const city = (String(body.city ?? "Khammam").trim() || "Khammam").slice(0, 60);
    const area = String(body.area ?? "").trim().slice(0, 120);
    const apartmentName = String(body.apartmentName ?? "").trim().slice(0, 120);
    const eatingFrequency = String(body.eatingFrequency ?? "DAILY").trim().slice(0, 32);
    const willingToPreOrder = body.willingToPreOrder !== false;
    const preferredCategories = Array.isArray(body.preferredCategories)
      ? body.preferredCategories.map(String).filter(Boolean).slice(0, 10)
      : [];
    const comments = String(body.comments ?? "").trim().slice(0, 500);
    const source = String(body.source ?? "WEB_WAITLIST").trim().slice(0, 40);

    const forwardedFor = request.headers.get("x-forwarded-for") || "";
    const ip = forwardedFor.split(",")[0]?.trim() || request.headers.get("cf-connecting-ip") || "unknown";
    const userAgent = request.headers.get("user-agent") || "unknown";

    const db = getFirebaseAdminDb();
    const docId = `hungr_${phone.replace(/\D/g, "")}`;

    const surveyData = {
      surveyId: docId,
      name: name || "Anonymous Foodie",
      phone,
      city,
      area: area || "Khammam Town",
      apartmentName: apartmentName || null,
      eatingFrequency,
      willingToPreOrder,
      preferredCategories: preferredCategories.length > 0 ? preferredCategories : ["TIFFIN_IDLI_DOSA"],
      comments: comments || null,
      source,
      ipAddress: ip,
      userAgent: userAgent.slice(0, 200),
      status: "VIP_WAITLIST",
      voucherEligible: true,
      voucherCode: "HUNGR50",
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    };

    // Use set with merge so if the user submits again, it updates their preferences idempotently
    await db.collection("hungr_surveys").doc(docId).set(surveyData, { merge: true });

    return NextResponse.json({
      ok: true,
      surveyId: docId,
      message: "Successfully joined the Hungr VIP Early Access waitlist!",
      voucherCode: "HUNGR50"
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to record survey response.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
