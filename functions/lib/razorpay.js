"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncRazorpayPayments = exports.razorpayWebhook = exports.verifyRazorpayPayment = exports.createRazorpayOrder = exports.RAZORPAY_WEBHOOK_SECRET = exports.RAZORPAY_KEY_SECRET = exports.RAZORPAY_KEY_ID = void 0;
exports.fulfillPayment = fulfillPayment;
const functions = require("firebase-functions");
const admin = require("firebase-admin");
const crypto = require("crypto");
const secure_callable_1 = require("./secure-callable");
const input_1 = require("./lib/input");
const app_config_1 = require("./app-config");
const subscriptions_1 = require("./subscriptions");
const schema_1 = require("./schema");
const notify_1 = require("./lib/notify");
const referrals_1 = require("./referrals");
const db = admin.firestore();
const { FieldValue, Timestamp } = admin.firestore;
const DAY_MS = 24 * 60 * 60 * 1000;
exports.RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || "rzp_live_TvEYRD4s7DgLuj";
exports.RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "rN8NyKBPiL5rifYV4TXr2VXu";
exports.RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || "rN8NyKBPiL5rifYV4TXr2VXu";
/**
 * Timing-safe string comparison to prevent timing analysis attacks on signatures.
 */
function timingSafeEqual(a, b) {
    if (typeof a !== "string" || typeof b !== "string")
        return false;
    const bufA = Buffer.from(a, "utf8");
    const bufB = Buffer.from(b, "utf8");
    if (bufA.length !== bufB.length)
        return false;
    return crypto.timingSafeEqual(bufA, bufB);
}
/**
 * Fulfills the subscription activation, single-job-post credit, or wallet deposit atomically.
 * Strictly idempotent: safe to call from verifyRazorpayPayment, razorpayWebhook, or admin sync.
 * IMPORTANT: All Firestore reads are executed BEFORE any writes inside the transaction.
 */
async function fulfillPayment(uid, orderId, paymentId) {
    const orderRef = db.collection("razorpay_orders").doc(orderId);
    const empRef = db.collection(schema_1.EmployerProfiles.COLLECTION).doc(uid);
    const paymentRecordRef = db.collection(schema_1.SubscriptionPayments.COLLECTION).doc(paymentId);
    const now = Date.now();
    // Pre-read order to determine plan / wallet outside write phase
    const preOrderSnap = await orderRef.get();
    if (!preOrderSnap.exists) {
        throw new Error("Order not found: " + orderId);
    }
    const preType = String(preOrderSnap.get("type") || "SUBSCRIPTION");
    const prePlanId = String(preOrderSnap.get("planId") || "");
    let resolvedPlan = null;
    if (preType === "SUBSCRIPTION" && prePlanId) {
        resolvedPlan = await (0, subscriptions_1.planById)(prePlanId);
        if (!resolvedPlan)
            throw new Error("Plan not found: " + prePlanId);
    }
    else if (preType === "WALLET") {
        await (0, referrals_1.ensureWallet)(uid);
    }
    let authPhone = "";
    let authName = "";
    try {
        const u = await admin.auth().getUser(uid);
        authPhone = u.phoneNumber || "";
        authName = u.displayName || "";
    }
    catch (_a) {
        // non-fatal
    }
    const result = await db.runTransaction(async (tx) => {
        // ---- 1. READ PHASE (all tx.get calls MUST happen before any tx.update/tx.set) ----
        const orderSnap = await tx.get(orderRef);
        if (!orderSnap.exists) {
            throw new Error("Order not found: " + orderId);
        }
        const type = String(orderSnap.get("type") || "SUBSCRIPTION");
        const planId = String(orderSnap.get("planId") || "");
        const amountPaise = Number(orderSnap.get("amountPaise") || 0);
        const customShopName = String(orderSnap.get("shopName") || "").trim();
        if (amountPaise <= 0) {
            throw new Error("Invalid order amount");
        }
        const recordedUid = String(orderSnap.get("uid") || "");
        if (recordedUid && recordedUid !== uid) {
            throw new Error("Order ownership mismatch");
        }
        // Already processed check
        const existingPaySnap = await tx.get(paymentRecordRef);
        if (orderSnap.get("status") === "PAID" && existingPaySnap.exists) {
            functions.logger.info("Order already fulfilled", { orderId, paymentId });
            return { ok: true, status: "ALREADY_PROCESSED", orderId, paymentId };
        }
        const empSnap = await tx.get(empRef);
        const eventId = `razorpay_${orderId}`;
        const ledgerSnap = type === "WALLET" ? await tx.get((0, referrals_1.ledgerRef)(eventId)) : null;
        const walletRead = type === "WALLET" ? await (0, referrals_1.readWallet)(tx, uid) : null;
        // ---- 2. COMPUTE & WRITE PHASE ----
        tx.update(orderRef, {
            paymentId,
            status: "PAID",
            verifiedAt: Timestamp.now(),
        });
        const empBusiness = String(empSnap.get(schema_1.EmployerProfiles.BUSINESS_NAME) || "").trim();
        const empOwner = String(empSnap.get(schema_1.EmployerProfiles.OWNER_NAME) || "").trim();
        const empPhone = String(empSnap.get(schema_1.EmployerProfiles.PHONE) || authPhone || "").trim();
        const displayEmployerName = [empOwner || authName, empBusiness || customShopName]
            .filter((s, idx, arr) => Boolean(s) && arr.indexOf(s) === idx)
            .join(" · ") || "Employer Account";
        const amountRupees = Math.max(1, Math.round(amountPaise / 100));
        if (type === "SUBSCRIPTION" || type === "CUSTOM_EMPLOYER_PLAN") {
            const S = schema_1.EmployerProfiles.Subscription;
            const currentSub = (empSnap.get(schema_1.EmployerProfiles.SUBSCRIPTION) || {});
            const currentPlanId = String(currentSub[S.PLAN_ID] || "");
            const currentStatus = String(currentSub[S.STATUS] || "NONE");
            const currentExpires = currentSub[S.EXPIRES_AT] instanceof admin.firestore.Timestamp
                ? currentSub[S.EXPIRES_AT].toMillis()
                : 0;
            const hasActiveMonthlyPlan = currentStatus === "ACTIVE" &&
                (currentExpires === 0 || currentExpires > now) &&
                Boolean(currentPlanId) &&
                !currentPlanId.startsWith("single_post_custom_") &&
                !currentPlanId.startsWith("custom_");
            let effectivePlanId = planId;
            let jobsToAdd = 1;
            let unlocksToAdd = 0;
            let validityDays = 30;
            let includeAi = false;
            let aiPerDay = 0;
            if (type === "CUSTOM_EMPLOYER_PLAN") {
                // Custom amount (₹1, ₹10, ₹29, or any amount) is STRICTLY for 1 single job post (Normal OR Instant) — NOT a whole-month subscription.
                effectivePlanId = `single_post_custom_${amountRupees}`;
                jobsToAdd = 1;
                unlocksToAdd = 0;
                validityDays = 30;
                includeAi = false;
                aiPerDay = 0;
            }
            else {
                const plan = resolvedPlan;
                if (!plan)
                    throw new Error("Plan not found: " + planId);
                effectivePlanId = plan.id;
                jobsToAdd = plan.jobs || 1;
                unlocksToAdd = plan.instantUnlocks || 0;
                validityDays = plan.validityDays || 30;
                includeAi = plan.ai === true;
                aiPerDay = includeAi ? (plan.aiPerDay || 100) : 0;
            }
            if (type === "CUSTOM_EMPLOYER_PLAN" && hasActiveMonthlyPlan) {
                // Keep existing monthly plan metadata intact and add just +1 single job post credit
                tx.set(empRef, {
                    [schema_1.EmployerProfiles.VERIFIED]: true,
                    [schema_1.EmployerProfiles.SUBSCRIPTION]: {
                        [S.STATUS]: "ACTIVE",
                        [S.CREDITS]: {
                            [S.CREDITS_NORMAL]: FieldValue.increment(1),
                        },
                    },
                    [schema_1.EmployerProfiles.UPDATED_AT]: Timestamp.fromMillis(now),
                }, { merge: true });
            }
            else {
                tx.set(empRef, {
                    [schema_1.EmployerProfiles.VERIFIED]: true,
                    [schema_1.EmployerProfiles.SUBSCRIPTION]: {
                        [S.PLAN_ID]: effectivePlanId,
                        [S.STATUS]: "ACTIVE",
                        [S.START_AT]: Timestamp.fromMillis(now),
                        [S.EXPIRES_AT]: Timestamp.fromMillis(now + validityDays * DAY_MS),
                        [S.CREDITS]: {
                            [S.CREDITS_NORMAL]: FieldValue.increment(jobsToAdd),
                            [S.CREDITS_INSTANT]: FieldValue.increment(unlocksToAdd),
                        },
                        [S.AI]: includeAi,
                        [S.AI_PER_DAY]: aiPerDay,
                    },
                    [schema_1.EmployerProfiles.UPDATED_AT]: Timestamp.fromMillis(now),
                }, { merge: true });
            }
            const businessName = customShopName ||
                empBusiness ||
                empOwner ||
                "Verified Employer";
            const area = String(empSnap.get(schema_1.EmployerProfiles.AREA) || empSnap.get(schema_1.EmployerProfiles.ADDRESS) || "India").trim();
            tx.set(db.collection("employer_supporters").doc(uid), {
                uid,
                name: businessName,
                city: area,
                totalPaidRupees: FieldValue.increment(amountRupees),
                lastPaidRupees: amountRupees,
                updatedAt: Timestamp.now(),
            }, { merge: true });
            tx.set(paymentRecordRef, {
                [schema_1.SubscriptionPayments.EMPLOYER_ID]: uid,
                employerName: displayEmployerName,
                employerPhone: empPhone,
                [schema_1.SubscriptionPayments.PLAN_ID]: effectivePlanId,
                [schema_1.SubscriptionPayments.AMOUNT_PAISE]: amountPaise,
                [schema_1.SubscriptionPayments.UPI_ID_USED]: "RAZORPAY_GATEWAY",
                [schema_1.SubscriptionPayments.UTR_NUMBER]: paymentId,
                [schema_1.SubscriptionPayments.STATUS]: "VERIFIED",
                [schema_1.SubscriptionPayments.CREATED_AT]: Timestamp.fromMillis(now),
                [schema_1.SubscriptionPayments.VERIFIED_AT]: Timestamp.fromMillis(now),
                paymentMethod: "RAZORPAY",
                orderId,
                paymentType: type,
            }, { merge: true });
            return { ok: true, status: "ACTIVE", planId: effectivePlanId, orderId, paymentId };
        }
        else {
            // WALLET DEPOSIT
            if (ledgerSnap && !ledgerSnap.exists && walletRead) {
                if (walletRead.data[schema_1.Wallets.BLOCKED] === true) {
                    throw new Error("User wallet is blocked");
                }
                (0, referrals_1.postEntry)(tx, uid, walletRead, eventId, schema_1.Values.LedgerType.WALLET_DEPOSIT, amountPaise, orderId);
            }
            const depRef = db.collection("wallet_deposits").doc(orderId);
            tx.set(depRef, {
                uid,
                amountRupees,
                amountPaise,
                utr: paymentId,
                method: "RAZORPAY",
                orderId,
                status: "COMPLETED",
                createdAt: Timestamp.now(),
                verifiedAt: Timestamp.now(),
            }, { merge: true });
            // Also mirror into subscription_payment_requests so every successful Razorpay payment is visible in Admin Payments
            tx.set(paymentRecordRef, {
                [schema_1.SubscriptionPayments.EMPLOYER_ID]: uid,
                employerName: displayEmployerName,
                employerPhone: empPhone,
                [schema_1.SubscriptionPayments.PLAN_ID]: `wallet_deposit_${amountRupees}`,
                [schema_1.SubscriptionPayments.AMOUNT_PAISE]: amountPaise,
                [schema_1.SubscriptionPayments.UPI_ID_USED]: "RAZORPAY_GATEWAY",
                [schema_1.SubscriptionPayments.UTR_NUMBER]: paymentId,
                [schema_1.SubscriptionPayments.STATUS]: "VERIFIED",
                [schema_1.SubscriptionPayments.CREATED_AT]: Timestamp.fromMillis(now),
                [schema_1.SubscriptionPayments.VERIFIED_AT]: Timestamp.fromMillis(now),
                paymentMethod: "RAZORPAY_WALLET",
                orderId,
                paymentType: type,
            }, { merge: true });
            return { ok: true, status: "COMPLETED", amountRupees, orderId, paymentId };
        }
    });
    // Post-transaction notifications
    if (result.status === "ACTIVE") {
        await (0, notify_1.notify)(uid, {
            type: "PAYMENT",
            templateId: "SUBSCRIPTION_ACTIVATED",
            role: schema_1.Values.Role.EMPLOYER,
            params: { plan: result.planId || "" },
            data: { orderId, paymentId },
        }).catch(() => undefined);
    }
    else if (result.status === "COMPLETED") {
        await (0, notify_1.notify)(uid, {
            type: "PAYMENT",
            templateId: "WALLET_CREDITED",
            role: schema_1.Values.Role.EMPLOYER,
            params: { amount: String(result.amountRupees || 0) },
            data: { orderId, paymentId },
        }).catch(() => undefined);
    }
    return result;
}
/**
 * Creates an authorized Razorpay Order for a subscription plan, single-post custom payment, or wallet recharge.
 */
exports.createRazorpayOrder = (0, secure_callable_1.onCallSecured)({ enforceAppCheck: false }, async (raw, context) => {
    var _a;
    const uid = (_a = context.auth) === null || _a === void 0 ? void 0 : _a.uid;
    if (!uid)
        (0, input_1.fail)("unauthenticated", "Authentication required");
    const data = (0, input_1.obj)(raw);
    const type = (0, input_1.str)(data, "type", { max: 30, optional: true }) || "SUBSCRIPTION"; // SUBSCRIPTION | CUSTOM_EMPLOYER_PLAN | WALLET
    const planId = (0, input_1.str)(data, "planId", { optional: true, max: 64 });
    const shopName = (0, input_1.str)(data, "shopName", { optional: true, max: 80 });
    const amountRupees = (0, input_1.int)(data, "amountRupees", { optional: true, min: 1, max: 100000 });
    let amountPaise = 0;
    let description = "DutyPe Service Payment";
    if (type === "CUSTOM_EMPLOYER_PLAN") {
        if (!amountRupees || amountRupees < 1 || amountRupees > 100000) {
            (0, input_1.fail)("invalid-argument", "Custom amount must be between ₹1 and ₹1,00,000");
        }
        amountPaise = amountRupees * 100;
        description = `Single Job Post Only (Normal/Instant) & Home Spotlight: ₹${amountRupees}`;
    }
    else if (type === "SUBSCRIPTION") {
        if (!planId)
            (0, input_1.fail)("invalid-argument", "planId is required for subscription");
        const plan = await (0, subscriptions_1.planById)(planId);
        if (!plan)
            (0, input_1.fail)("not-found", "Plan not found: " + planId);
        amountPaise = plan.pricePaise || 0;
        description = `DutyPe Subscription: ${plan.id}`;
    }
    else {
        // Wallet recharge (Closed-loop PPI compliant: min ₹50, max ₹2,000)
        if (!amountRupees || amountRupees < 50 || amountRupees > 2000) {
            (0, input_1.fail)("invalid-argument", "Wallet deposit amount must be between ₹50 and ₹2,000");
        }
        amountPaise = amountRupees * 100;
        description = `DutyPe Wallet Deposit: ₹${amountRupees}`;
    }
    const receipt = `rcpt_${uid.slice(0, 8)}_${Date.now()}`;
    const authHeader = "Basic " + Buffer.from(`${exports.RAZORPAY_KEY_ID}:${exports.RAZORPAY_KEY_SECRET}`).toString("base64");
    try {
        const res = await fetch("https://api.razorpay.com/v1/orders", {
            method: "POST",
            headers: {
                "Authorization": authHeader,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                amount: amountPaise,
                currency: "INR",
                receipt,
                notes: {
                    uid,
                    type,
                    planId: planId || "",
                    amountPaise: String(amountPaise),
                },
            }),
        });
        if (!res.ok) {
            const errText = await res.text();
            functions.logger.error("Razorpay order creation failed", { status: res.status, body: errText });
            (0, input_1.fail)("internal", "Failed to create Razorpay order: " + errText);
        }
        const orderData = (await res.json());
        // Record order in Firestore for strict verification during fulfillment
        await db.collection("razorpay_orders").doc(orderData.id).set({
            orderId: orderData.id,
            uid,
            type,
            planId: planId || "",
            shopName: shopName || "",
            amountPaise,
            currency: "INR",
            receipt,
            status: "CREATED",
            createdAt: Timestamp.now(),
        });
        return {
            orderId: orderData.id,
            amountPaise: orderData.amount,
            currency: orderData.currency,
            keyId: exports.RAZORPAY_KEY_ID,
            name: "DutyPe",
            description,
        };
    }
    catch (err) {
        functions.logger.error("Error in createRazorpayOrder", err);
        (0, input_1.fail)("internal", err instanceof Error ? err.message : "Razorpay communication error");
    }
});
/**
 * Verifies Razorpay payment signature and activates the subscription, single-job credit, or wallet immediately.
 */
exports.verifyRazorpayPayment = (0, secure_callable_1.onCallSecured)({ enforceAppCheck: false }, async (raw, context) => {
    var _a;
    const uid = (_a = context.auth) === null || _a === void 0 ? void 0 : _a.uid;
    if (!uid)
        (0, input_1.fail)("unauthenticated", "Authentication required");
    const data = (0, input_1.obj)(raw);
    const orderId = (0, input_1.str)(data, "orderId", { max: 100 });
    const paymentId = (0, input_1.str)(data, "paymentId", { max: 100 });
    const signature = (0, input_1.str)(data, "signature", { max: 150 });
    // 1. Validate signature using HMAC-SHA256 with timing-safe comparison
    const expectedSignature = crypto
        .createHmac("sha256", exports.RAZORPAY_KEY_SECRET)
        .update(`${orderId}|${paymentId}`)
        .digest("hex");
    if (!timingSafeEqual(expectedSignature, signature)) {
        functions.logger.warn("Razorpay signature mismatch", { orderId, paymentId });
        (0, input_1.fail)("permission-denied", "Payment verification failed: invalid signature");
    }
    // 2. Fulfill atomically inside Firestore transaction
    return await fulfillPayment(uid, orderId, paymentId);
});
/**
 * Razorpay Webhook for server-to-server asynchronous payment capture confirmation.
 * Registered URL: https://asia-south1-dutype-860ac.cloudfunctions.net/razorpayWebhook
 */
exports.razorpayWebhook = functions
    .region("asia-south1")
    .https.onRequest(async (req, res) => {
    var _a, _b, _c;
    if (req.method !== "POST") {
        res.status(405).send("Method Not Allowed");
        return;
    }
    const signature = req.headers["x-razorpay-signature"];
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || exports.RAZORPAY_KEY_SECRET;
    if (!signature) {
        functions.logger.warn("Razorpay webhook rejected: missing signature header");
        res.status(400).send("Missing signature header");
        return;
    }
    const rawBody = req.rawBody
        ? req.rawBody.toString()
        : JSON.stringify(req.body);
    const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
    if (!timingSafeEqual(expected, signature)) {
        functions.logger.warn("Razorpay webhook signature mismatch");
        res.status(400).send("Invalid signature");
        return;
    }
    const event = (_a = req.body) === null || _a === void 0 ? void 0 : _a.event;
    functions.logger.info("Razorpay webhook verified and received", { event });
    try {
        if (event === "order.paid" || event === "payment.captured") {
            const payload = req.body.payload;
            const orderEntity = (_b = payload === null || payload === void 0 ? void 0 : payload.order) === null || _b === void 0 ? void 0 : _b.entity;
            const paymentEntity = (_c = payload === null || payload === void 0 ? void 0 : payload.payment) === null || _c === void 0 ? void 0 : _c.entity;
            const orderId = (orderEntity === null || orderEntity === void 0 ? void 0 : orderEntity.id) || (paymentEntity === null || paymentEntity === void 0 ? void 0 : paymentEntity.order_id);
            const paymentId = paymentEntity === null || paymentEntity === void 0 ? void 0 : paymentEntity.id;
            const notes = (orderEntity === null || orderEntity === void 0 ? void 0 : orderEntity.notes) || (paymentEntity === null || paymentEntity === void 0 ? void 0 : paymentEntity.notes) || {};
            let uid = notes.uid;
            if (!uid && orderId) {
                const orderDoc = await db.collection("razorpay_orders").doc(orderId).get();
                uid = orderDoc.get("uid") || "";
            }
            if (orderId && uid) {
                await fulfillPayment(uid, orderId, paymentId || `pay_${Date.now()}`);
                functions.logger.info("Razorpay webhook fulfilled successfully", { orderId, uid });
            }
        }
        res.status(200).json({ status: "ok" });
    }
    catch (err) {
        functions.logger.error("Razorpay webhook processing error", err);
        res.status(500).send("Webhook processing error");
    }
});
/**
 * Admin callable: fetches recent payments directly from Razorpay API, reconciles any
 * captured payments that were missed by client callback or webhook (granting credits &
 * writing VERIFIED records to subscription_payment_requests), and returns the live gateway feed.
 */
exports.syncRazorpayPayments = (0, secure_callable_1.onCallSecured)({ enforceAppCheck: false }, async (raw, context) => {
    if (!(await (0, app_config_1.isCallerAdmin)(context)))
        (0, input_1.fail)("permission-denied", "Admins only");
    const data = (0, input_1.obj)(raw);
    const count = Math.min(100, Math.max(10, Number(data.count || 50)));
    const authHeader = "Basic " + Buffer.from(`${exports.RAZORPAY_KEY_ID}:${exports.RAZORPAY_KEY_SECRET}`).toString("base64");
    const res = await fetch(`https://api.razorpay.com/v1/payments?count=${count}`, {
        headers: { Authorization: authHeader },
    });
    if (!res.ok) {
        const errText = await res.text();
        functions.logger.error("Razorpay fetch payments failed", { status: res.status, body: errText });
        (0, input_1.fail)("internal", "Failed to fetch Razorpay payments: " + errText);
    }
    const body = (await res.json());
    const items = body.items || [];
    let newlyVerifiedCount = 0;
    const normalized = [];
    for (const p of items) {
        const paymentId = String(p.id || "");
        const orderId = String(p.order_id || "");
        const amountPaise = Number(p.amount || 0);
        const status = String(p.status || "");
        const contact = String(p.contact || "");
        const notes = p.notes || {};
        const createdAtMs = (Number(p.created_at || 0) || Math.floor(Date.now() / 1000)) * 1000;
        let uid = String(notes.uid || "");
        let planId = String(notes.planId || "");
        let paymentType = String(notes.type || "CUSTOM_EMPLOYER_PLAN");
        let orderDocExists = false;
        if (orderId) {
            const orderSnap = await db.collection("razorpay_orders").doc(orderId).get();
            if (orderSnap.exists) {
                orderDocExists = true;
                uid = String(orderSnap.get("uid") || uid);
                planId = String(orderSnap.get("planId") || planId);
                paymentType = String(orderSnap.get("type") || paymentType);
            }
        }
        if (!uid && contact) {
            const roleDoc = await db.collection("phoneRoles").doc(contact).get();
            if (roleDoc.exists) {
                uid = String(roleDoc.get("uid") || "");
            }
            else {
                try {
                    const authUser = await admin.auth().getUserByPhoneNumber(contact);
                    uid = authUser.uid;
                }
                catch (_a) {
                    // non-fatal
                }
            }
        }
        let employerName = "";
        let employerPhone = contact;
        if (uid) {
            const empSnap = await db.collection(schema_1.EmployerProfiles.COLLECTION).doc(uid).get();
            if (empSnap.exists) {
                const owner = String(empSnap.get(schema_1.EmployerProfiles.OWNER_NAME) || "").trim();
                const biz = String(empSnap.get(schema_1.EmployerProfiles.BUSINESS_NAME) || "").trim();
                employerName = [owner, biz].filter((s, idx, arr) => Boolean(s) && arr.indexOf(s) === idx).join(" · ");
                employerPhone = String(empSnap.get(schema_1.EmployerProfiles.PHONE) || contact || "");
            }
        }
        if (status === "captured") {
            const existingReq = await db.collection(schema_1.SubscriptionPayments.COLLECTION).doc(paymentId).get();
            const orderPaid = orderDocExists
                ? (await db.collection("razorpay_orders").doc(orderId).get()).get("status") === "PAID"
                : false;
            if (!existingReq.exists || (orderDocExists && !orderPaid)) {
                try {
                    const effectiveOrderId = orderId || `rzp_direct_${paymentId}`;
                    if (!orderDocExists && uid) {
                        await db.collection("razorpay_orders").doc(effectiveOrderId).set({
                            orderId: effectiveOrderId,
                            uid,
                            type: paymentType || "CUSTOM_EMPLOYER_PLAN",
                            planId: planId || "",
                            shopName: "",
                            amountPaise,
                            currency: "INR",
                            receipt: `sync_${paymentId}`,
                            status: "CREATED",
                            createdAt: Timestamp.fromMillis(createdAtMs),
                        });
                    }
                    if (uid) {
                        await fulfillPayment(uid, effectiveOrderId, paymentId);
                        // Preserve original Razorpay capture timestamp so sorting matches actual payment time
                        await db.collection(schema_1.SubscriptionPayments.COLLECTION).doc(paymentId).set({ createdAt: Timestamp.fromMillis(createdAtMs) }, { merge: true });
                    }
                    else {
                        const rupees = Math.max(1, Math.round(amountPaise / 100));
                        await db.collection(schema_1.SubscriptionPayments.COLLECTION).doc(paymentId).set({
                            [schema_1.SubscriptionPayments.EMPLOYER_ID]: "razorpay_guest",
                            employerName: String(p.description || "Razorpay Direct Payment"),
                            employerPhone: contact,
                            [schema_1.SubscriptionPayments.PLAN_ID]: `direct_payment_${rupees}`,
                            [schema_1.SubscriptionPayments.AMOUNT_PAISE]: amountPaise,
                            [schema_1.SubscriptionPayments.UPI_ID_USED]: "RAZORPAY_GATEWAY",
                            [schema_1.SubscriptionPayments.UTR_NUMBER]: paymentId,
                            [schema_1.SubscriptionPayments.STATUS]: "VERIFIED",
                            [schema_1.SubscriptionPayments.CREATED_AT]: Timestamp.fromMillis(createdAtMs),
                            [schema_1.SubscriptionPayments.VERIFIED_AT]: Timestamp.now(),
                            paymentMethod: "RAZORPAY",
                            orderId: orderId || effectiveOrderId,
                        }, { merge: true });
                    }
                    newlyVerifiedCount++;
                }
                catch (err) {
                    functions.logger.warn("syncRazorpayPayments reconcile item failed", { paymentId, orderId, err });
                }
            }
        }
        normalized.push({
            id: paymentId,
            orderId,
            amountPaise,
            status,
            method: String(p.method || ""),
            contact,
            email: String(p.email || ""),
            uid,
            employerName,
            employerPhone,
            planId: planId || (paymentType === "CUSTOM_EMPLOYER_PLAN" ? `single_post_custom_${Math.round(amountPaise / 100)}` : paymentType),
            description: String(p.description || ""),
            errorDescription: String(p.error_description || ""),
            createdAtMs,
        });
    }
    return {
        ok: true,
        newlyVerifiedCount,
        totalFetched: normalized.length,
        payments: normalized,
    };
});
//# sourceMappingURL=razorpay.js.map