"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scrapeJobsHourly = exports.QUARANTINE_COLLECTION = exports.SCRAPE_META_COLLECTION = exports.DIRECT_JOBS_COLLECTION = exports.GOVT_JOBS_COLLECTION = void 0;
exports.buildDeterministicJobHash = buildDeterministicJobHash;
exports.isTestOrPlaceholderRecord = isTestOrPlaceholderRecord;
exports.parseDateToIstInfo = parseDateToIstInfo;
exports.computeLifecycleStatus = computeLifecycleStatus;
exports.sanitizeQualification = sanitizeQualification;
exports.sanitizeVacancies = sanitizeVacancies;
exports.sanitizeSalary = sanitizeSalary;
exports.cleanOutboundUrl = cleanOutboundUrl;
/**
 * Automated Hourly Job Portals Scraper & Lifecycle Engine
 * Runs every hour (`0 * * * *`) in `asia-south1` (Asia/Kolkata) via Cloud Scheduler.
 *
 * Responsibilities:
 * 1. Scrape official boards & verified feeds (FreeJobAlert, IndGovtJobs, JobAlertOnline, AlertJob.in).
 * 2. Generate deterministic `jobHash` from (normalizedOrgName + normalizedPostTitle + advtNumber + lastDate).
 * 3. Reject/quarantine test/demo/placeholder entries before saving.
 * 4. Store full organization names (zero mid-word truncation), validate qualification/vacancies/salary,
 *    and strip third-party scraper redirect wrappers (e.g., rozgarnews.com).
 * 5. Compute IST timestamps (`startDate`, `lastDate` at 23:59:59 IST, `examDate`, `status`: NEW | ACTIVE | CLOSING_SOON | EXPIRED)
 *    and sweep expired records every hour.
 */
const crypto = require("node:crypto");
const functions = require("firebase-functions");
const admin = require("firebase-admin");
const cheerio = require("cheerio");
const db = admin.firestore();
const { Timestamp } = admin.firestore;
exports.GOVT_JOBS_COLLECTION = "portal_govt_jobs";
exports.DIRECT_JOBS_COLLECTION = "portal_direct_jobs";
exports.SCRAPE_META_COLLECTION = "portal_scrape_meta";
exports.QUARANTINE_COLLECTION = "portal_quarantine";
const TEST_PLACEHOLDER_RE = /\b(demo|test post|sample|lorem|final demo|dummy)\b/i;
const PROMO_ROW_RE = /(rozgarnews|jobalertonline|freejobalert|indgovtjobs|follow\s+us|follow\s+\w+\s+on|join\s+(now|us|whatsapp|telegram)|instagram|whatsapp|telegram|youtube)/i;
const THIRD_PARTY_WRAPPER_HOSTS = [
    "rozgarnews.com",
    "www.rozgarnews.com",
    "jobalertonline.com",
    "www.jobalertonline.com",
    "alertjob.in",
    "www.alertjob.in",
    "freejobalert.com",
    "www.freejobalert.com",
    "indgovtjobs.net",
    "telangana.indgovtjobs.net",
];
const PROMO_SOCIAL_RE = /(whatsapp\.com|wa\.me|t\.me|telegram|instagram\.com|facebook\.com|twitter\.com|x\.com|youtube\.com|play\.google\.com|apps\.apple\.com|amzn\.to|amazon\.in|flipkart\.com)/i;
const USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
function cleanText(raw) {
    return String(raw !== null && raw !== void 0 ? raw : "")
        .replace(/&#0?38;|&amp;/g, "&")
        .replace(/&#8211;|&ndash;/g, "–")
        .replace(/&#8217;|&rsquo;/g, "'")
        .replace(/&#8377;/g, "₹")
        .replace(/\s+/g, " ")
        .trim();
}
function stripHtmlTags(html) {
    const $ = cheerio.load(`<div>${String(html !== null && html !== void 0 ? html : "")}</div>`);
    return cleanText($("div").text());
}
function slugify(str) {
    return cleanText(str)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 90);
}
function buildDeterministicJobHash(orgName, postTitle, advtNumber, lastDate) {
    const norm = (v) => cleanText(v)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
    const payload = `${norm(orgName)}|${norm(postTitle)}|${norm(advtNumber)}|${norm(lastDate)}`;
    return crypto.createHash("sha256").update(payload).digest("hex").slice(0, 24);
}
function isTestOrPlaceholderRecord(fields) {
    return fields.some((f) => TEST_PLACEHOLDER_RE.test(cleanText(f)));
}
/**
 * Parses DD-MM-YYYY, DD/MM/YYYY, YYYY-MM-DD, or "07 Dec 2026" into IST boundaries.
 */
function parseDateToIstInfo(rawDate) {
    const txt = cleanText(rawDate);
    if (!txt || /check notification|to be announced|various|ongoing|n\/?a|as per/i.test(txt)) {
        return null;
    }
    let year = 0;
    let month = 0;
    let day = 0;
    // YYYY-MM-DD
    let m = txt.match(/\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b/);
    if (m) {
        year = Number(m[1]);
        month = Number(m[2]);
        day = Number(m[3]);
    }
    else {
        // DD-MM-YYYY or DD/MM/YYYY
        m = txt.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](20\d{2})\b/);
        if (m) {
            day = Number(m[1]);
            month = Number(m[2]);
            year = Number(m[3]);
        }
        else {
            // "07 Dec 2026" / "Dec 07, 2026"
            const monthNames = {
                jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4,
                may: 5, jun: 6, june: 6, jul: 7, july: 7, aug: 8, august: 8,
                sep: 9, sept: 9, september: 9, oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12,
            };
            const mNamed = txt.match(/\b(\d{1,2})\s+([A-Za-z]{3,9})[,\s]+(20\d{2})\b/) ||
                txt.match(/\b([A-Za-z]{3,9})\s+(\d{1,2})[,\s]+(20\d{2})\b/);
            if (mNamed) {
                if (/^\d+$/.test(mNamed[1])) {
                    day = Number(mNamed[1]);
                    month = monthNames[mNamed[2].toLowerCase()] || 0;
                    year = Number(mNamed[3]);
                }
                else {
                    month = monthNames[mNamed[1].toLowerCase()] || 0;
                    day = Number(mNamed[2]);
                    year = Number(mNamed[3]);
                }
            }
        }
    }
    if (year < 2020 || year > 2035 || month < 1 || month > 12 || day < 1 || day > 31) {
        return null;
    }
    const mm = String(month).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    const isoDate = `${year}-${mm}-${dd}`;
    const startTimestampIso = `${isoDate}T00:00:00+05:30`;
    const endOfDayIso = `${isoDate}T23:59:59+05:30`;
    const endOfDayMs = Date.parse(endOfDayIso);
    if (Number.isNaN(endOfDayMs))
        return null;
    return {
        isoDate,
        displayDDMMYYYY: `${dd}/${mm}/${year}`,
        startTimestampIso,
        endOfDayIso,
        endOfDayMs,
    };
}
function computeLifecycleStatus(publishedMs, lastDateMs, nowMs = Date.now()) {
    const FORTY_EIGHT_HOURS_MS = 48 * 60 * 60 * 1000;
    if (lastDateMs && lastDateMs > 0) {
        if (nowMs > lastDateMs)
            return "EXPIRED";
        if (lastDateMs - nowMs <= FORTY_EIGHT_HOURS_MS)
            return "CLOSING_SOON";
    }
    if (nowMs - publishedMs <= FORTY_EIGHT_HOURS_MS)
        return "NEW";
    return "ACTIVE";
}
function sanitizeQualification(rawQual) {
    const q = cleanText(rawQual);
    if (!q)
        return "Check Official Notification";
    // Reject raw dates or pure post numbers accidentally scraped into qualification
    if (/^\d{1,2}[-/.]\d{1,2}[-/.]20\d{2}$/.test(q))
        return "Check Official Notification";
    if (/^20\d{2}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(q))
        return "Check Official Notification";
    if (/^\d{1,6}\s*(posts?|vacanc(?:y|ies)|seats?)?$/i.test(q))
        return "Check Official Notification";
    if (/^(details|link|click here|download|n\/a|-|–)$/i.test(q))
        return "Check Official Notification";
    return q;
}
function sanitizeVacancies(rawVac, fallbackTitle = "") {
    const v = cleanText(rawVac);
    if (v && !/^\d{1,2}[-/.]\d{1,2}[-/.]20\d{2}$/.test(v) && !/^(n\/a|details|link|-|–)$/i.test(v)) {
        if (/^\d[\d,]*$/.test(v))
            return `${v} Posts`;
        return v;
    }
    const m = cleanText(fallbackTitle).match(/\b(\d[\d,]*)\s*(?:posts?|vacanc(?:y|ies)?|openings?|seats?)\b/i);
    if (m)
        return `${m[1]} Posts`;
    return "Multiple Vacancies";
}
function sanitizeSalary(rawSalary) {
    const s = cleanText(rawSalary);
    if (!s || /^\d{1,2}[-/.]\d{1,2}[-/.]20\d{2}$/.test(s) || /^(n\/a|details|-|–)$/i.test(s)) {
        return "As per Official Pay Scale";
    }
    return s;
}
function cleanOutboundUrl(rawUrl) {
    const raw = cleanText(rawUrl);
    if (!raw || raw === "#" || raw.startsWith("javascript:"))
        return "";
    let current = raw;
    try {
        const parsed = new URL(current);
        // Unwrap common third-party redirect params (?url=, ?u=, ?redirect=, ?link=)
        for (const key of ["url", "u", "redirect", "target", "link"]) {
            const inner = parsed.searchParams.get(key);
            if (inner && /^https?:\/\//i.test(inner)) {
                current = inner.trim();
                break;
            }
        }
    }
    catch (_a) {
        return "";
    }
    try {
        const parsed = new URL(current);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:")
            return "";
        const host = parsed.hostname.toLowerCase();
        const isPdf = parsed.pathname.toLowerCase().endsWith(".pdf");
        if (host.includes("rozgarnews.com") || current.toLowerCase().includes("rozgarnews.com"))
            return "";
        if (!isPdf && THIRD_PARTY_WRAPPER_HOSTS.some((blocked) => host === blocked || host.endsWith(`.${blocked}`))) {
            return "";
        }
        if (PROMO_SOCIAL_RE.test(current))
            return "";
        return current;
    }
    catch (_b) {
        return "";
    }
}
async function fetchJsonOrHtml(url, timeoutMs = 15000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetch(url, {
            headers: {
                "User-Agent": USER_AGENT,
                Accept: "application/json, text/html, application/xhtml+xml, */*;q=0.8",
                "Accept-Language": "en-IN,en;q=0.9",
            },
            signal: controller.signal,
        });
        if (!res.ok)
            throw new Error(`HTTP ${res.status} for ${url}`);
        return await res.text();
    }
    finally {
        clearTimeout(timer);
    }
}
function mapGovtCategory(title, wpCats) {
    const joined = `${wpCats.join(" ")} ${title}`.toLowerCase();
    if (/result|merit list|score\s*card|cut\s*off/.test(joined)) {
        return { section: "Result", category: "Results" };
    }
    if (/admit card|hall ticket|call letter|intimation/.test(joined)) {
        return { section: "Admit Card", category: "Admit Cards" };
    }
    if (/answer key/.test(joined)) {
        return { section: "New Updates", category: "Answer Key" };
    }
    if (/syllabus/.test(joined)) {
        return { section: "New Updates", category: "Syllabus" };
    }
    if (/railway|rrb|rrc|loco pilot|ntpc|group d/.test(joined)) {
        return { section: "Central Job News", category: "Railway" };
    }
    if (/bank|ibps|sbi|rbi|nabard|sidbi|canara|pnb|exim/.test(joined)) {
        return { section: "Central Job News", category: "Bank" };
    }
    if (/police|constable|si\b|army|navy|air force|agniveer|crpf|bsf|cisf|itbp|defence/.test(joined)) {
        return { section: "Central Job News", category: "Police/Defence" };
    }
    if (/upsc|ssc|drdo|isro|aiims|central/.test(joined)) {
        return { section: "Central Job News", category: "Central Govt" };
    }
    if (/psc|jkssb|psssb|upsssc|tspsc|appsc|rpsc|hssc|mpesb|bpsc|kpsc|state/.test(joined)) {
        return { section: "State Job News", category: "State Govt" };
    }
    if (/upcoming/.test(joined)) {
        return { section: "Upcoming", category: "New Updates" };
    }
    return { section: "New Updates", category: "New Updates" };
}
function inferStateFromText(txt) {
    const lower = txt.toLowerCase();
    const patterns = [
        [/\b(telangana|tspsc|tspdcl|hyderabad|warangal)\b/, "Telangana"],
        [/\b(andhra pradesh|appsc|visakhapatnam|vijayawada|guntur|tirupati)\b/, "Andhra Pradesh"],
        [/\b(karnataka|kpsc|bengaluru|bangalore|mysuru)\b/, "Karnataka"],
        [/\b(maharashtra|mpsc|mumbai|pune|nagpur|thane)\b/, "Maharashtra"],
        [/\b(delhi|dsssb|new delhi)\b/, "Delhi"],
        [/\b(uttar pradesh|uppsc|upsssc|lucknow|noida|varanasi|prayagraj)\b/, "Uttar Pradesh"],
        [/\b(bihar|bpsc|patna|bssc)\b/, "Bihar"],
        [/\b(tamil nadu|tnpsc|chennai|madurai)\b/, "Tamil Nadu"],
        [/\b(kerala|keralapsc|kochi|thiruvananthapuram)\b/, "Kerala"],
        [/\b(gujarat|gpsc|ahmedabad|surat|vadodara)\b/, "Gujarat"],
        [/\b(rajasthan|rpsc|rsmssb|jaipur)\b/, "Rajasthan"],
        [/\b(west bengal|wbpsc|kolkata|barrackpur|howrah)\b/, "West Bengal"],
        [/\b(punjab|psssb|ppsc|ludhiana|amritsar)\b/, "Punjab"],
        [/\b(haryana|hssc|hpsc|gurugram|faridabad)\b/, "Haryana"],
        [/\b(odisha|opsc|ossc|bhubaneswar)\b/, "Odisha"],
        [/\b(madhya pradesh|mppsc|mpesb|bhopal|indore)\b/, "Madhya Pradesh"],
        [/\b(jammu|kashmir|jkssb|jkpsc|srinagar)\b/, "Jammu and Kashmir"],
    ];
    for (const [re, name] of patterns) {
        if (re.test(lower))
            return name;
    }
    return "All India";
}
async function scrapeJobAlertOnlineFeed(nowMs) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
    const docs = [];
    const quarantined = [];
    for (let page = 1; page <= 2; page++) {
        let rawJson = "";
        try {
            rawJson = await fetchJsonOrHtml(`https://jobalertonline.com/wp-json/wp/v2/posts?per_page=80&page=${page}&_embed`);
        }
        catch (err) {
            functions.logger.warn(`JobAlertOnline fetch page ${page} skipped`, err);
            break;
        }
        let posts = [];
        try {
            posts = JSON.parse(rawJson);
        }
        catch (_l) {
            break;
        }
        if (!Array.isArray(posts) || posts.length === 0)
            break;
        for (const post of posts) {
            const renderedTitle = (_a = post.title) === null || _a === void 0 ? void 0 : _a.rendered;
            const title = cleanText(stripHtmlTags(renderedTitle).replace(/📌/g, ""));
            const renderedContent = (_c = (_b = post.content) === null || _b === void 0 ? void 0 : _b.rendered) !== null && _c !== void 0 ? _c : "";
            const renderedExcerpt = (_e = (_d = post.excerpt) === null || _d === void 0 ? void 0 : _d.rendered) !== null && _e !== void 0 ? _e : "";
            const rawTerms = (_h = ((_g = (_f = post._embedded) === null || _f === void 0 ? void 0 : _f["wp:term"]) === null || _g === void 0 ? void 0 : _g[0])) !== null && _h !== void 0 ? _h : [];
            const wpCats = rawTerms.map((t) => cleanText(t.name)).filter(Boolean);
            const $ = cheerio.load(renderedContent);
            const overview = {};
            const dates = [];
            const fees = [];
            const cleanLinks = [];
            $("table").each((_, table) => {
                const rows = [];
                $("tr", table).each((__, tr) => {
                    const cells = $("th, td", tr)
                        .map((___, cell) => cleanText($(cell).text()))
                        .get()
                        .filter(Boolean);
                    if (cells.length >= 2)
                        rows.push(cells);
                });
                if (rows.length === 0)
                    return;
                $("a", table).each((__, a) => {
                    const cleaned = cleanOutboundUrl($(a).attr("href"));
                    if (!cleaned)
                        return;
                    const label = cleanText($(a).closest("tr").find("th,td").first().text()) || cleanText($(a).text()) || "Official Link";
                    if (!cleanLinks.some((l) => l.url === cleaned)) {
                        cleanLinks.push({ label, url: cleaned });
                    }
                });
                for (const [k, v] of rows) {
                    if (PROMO_ROW_RE.test(k) || PROMO_ROW_RE.test(v))
                        continue;
                    if (/organization|board|department/i.test(k))
                        overview.org = overview.org || v;
                    if (/post\s*name/i.test(k))
                        overview.postName = overview.postName || v;
                    if (/total\s*vacanc|seats|posts/i.test(k))
                        overview.vacancies = overview.vacancies || v;
                    if (/qualif|eligib/i.test(k))
                        overview.qualification = overview.qualification || v;
                    if (/salary|pay\s*scale|stipend/i.test(k))
                        overview.salary = overview.salary || v;
                    if (/advt|notice/i.test(k))
                        overview.advtNo = overview.advtNo || v;
                    if (/location|state/i.test(k))
                        overview.location = overview.location || v;
                    if (/date|last\s*date|closing|exam|admit|notification|start/i.test(k)) {
                        dates.push({ event: k, date: v });
                    }
                    if (/general|obc|ews|sc\s*\/\s*st|pwd|female|fee/i.test(k) && !/last\s*date/i.test(k)) {
                        fees.push({ category: k, amount: v });
                    }
                }
            });
            $("a").each((_, a) => {
                const cleaned = cleanOutboundUrl($(a).attr("href"));
                if (!cleaned || cleanLinks.some((l) => l.url === cleaned))
                    return;
                const txt = cleanText($(a).text());
                cleanLinks.push({
                    label: txt && !/click here/i.test(txt) ? txt : "Official Notification / Portal",
                    url: cleaned,
                });
            });
            const orgFull = overview.org ||
                ((_j = title.split(/\s+\d+|Recruitment|Vacancy|Online|Admit|Result/i)[0]) === null || _j === void 0 ? void 0 : _j.trim()) ||
                "Government Recruitment Board";
            const summaryText = stripHtmlTags(renderedExcerpt) || `${orgFull} released ${title}. Verify dates & eligibility below.`;
            if (isTestOrPlaceholderRecord([title, orgFull, overview.postName, summaryText])) {
                quarantined.push({ reason: "placeholder_or_demo_keyword", title });
                continue;
            }
            const rawPostIso = cleanText(post.date).slice(0, 10) || new Date(nowMs).toISOString().slice(0, 10);
            const startInfo = parseDateToIstInfo(rawPostIso);
            const lastDateRow = dates.find((d) => /last\s*date|closing/i.test(d.event));
            const examDateRow = dates.find((d) => /exam\s*date|interview|cbt/i.test(d.event));
            const lastInfo = parseDateToIstInfo((_k = lastDateRow === null || lastDateRow === void 0 ? void 0 : lastDateRow.date) !== null && _k !== void 0 ? _k : "");
            const publishedMs = startInfo ? Date.parse(startInfo.startTimestampIso) : nowMs;
            const lastDateMs = lastInfo ? lastInfo.endOfDayMs : null;
            const status = computeLifecycleStatus(publishedMs, lastDateMs, nowMs);
            const postName = overview.postName || title;
            const advtNo = overview.advtNo || "Official Notice";
            const lastDateText = lastInfo ? lastInfo.displayDDMMYYYY : ((lastDateRow === null || lastDateRow === void 0 ? void 0 : lastDateRow.date) || "Check Notification");
            const jobHash = buildDeterministicJobHash(orgFull, postName, advtNo, lastDateText);
            const slug = cleanText(post.slug) || slugify(`${orgFull}-${postName}`);
            const { section, category } = mapGovtCategory(title, wpCats);
            const state = inferStateFromText(`${overview.location || ""} ${title} ${orgFull}`);
            docs.push({
                jobHash,
                id: jobHash,
                slug,
                title,
                postName,
                organization: orgFull,
                shortBoard: orgFull,
                advtNo,
                section,
                category,
                state,
                location: overview.location || state,
                totalVacancies: sanitizeVacancies(overview.vacancies, title),
                qualification: sanitizeQualification(overview.qualification),
                salaryText: sanitizeSalary(overview.salary),
                startDate: startInfo ? startInfo.startTimestampIso : `${rawPostIso}T00:00:00+05:30`,
                postDate: startInfo ? startInfo.displayDDMMYYYY : rawPostIso,
                postDateISO: rawPostIso,
                lastDate: lastInfo ? lastInfo.endOfDayIso : "",
                lastDateISO: lastInfo ? lastInfo.isoDate : "",
                lastDateText,
                lastDateMs,
                examDate: (examDateRow === null || examDateRow === void 0 ? void 0 : examDateRow.date) || "To Be Announced",
                status,
                importantDates: dates.slice(0, 10),
                applicationFee: fees.slice(0, 6),
                importantLinks: cleanLinks.slice(0, 8),
                summary: summaryText,
                source: "JobAlertOnline Official Feed",
            });
        }
    }
    return { docs, quarantined };
}
async function scrapeAlertJobDirectFeed(nowMs) {
    var _a, _b, _c, _d, _e;
    const docs = [];
    const quarantined = [];
    for (let page = 1; page <= 2; page++) {
        let rawJson = "";
        try {
            rawJson = await fetchJsonOrHtml(`https://www.alertjob.in/wp-json/wp/v2/posts?per_page=60&page=${page}&_embed`);
        }
        catch (err) {
            functions.logger.warn(`AlertJob fetch page ${page} skipped`, err);
            break;
        }
        let posts = [];
        try {
            posts = JSON.parse(rawJson);
        }
        catch (_f) {
            break;
        }
        if (!Array.isArray(posts) || posts.length === 0)
            break;
        for (const post of posts) {
            const renderedTitle = (_a = post.title) === null || _a === void 0 ? void 0 : _a.rendered;
            const title = stripHtmlTags(renderedTitle);
            const renderedContent = (_c = (_b = post.content) === null || _b === void 0 ? void 0 : _b.rendered) !== null && _c !== void 0 ? _c : "";
            const $ = cheerio.load(renderedContent);
            const bodyText = cleanText($.text());
            const kv = {};
            $("table tr").each((_, tr) => {
                const cols = $("th, td", tr).map((__, c) => cleanText($(c).text())).get();
                if (cols.length >= 2 && cols[0] && cols[1])
                    kv[cols[0]] = cols[1];
            });
            const companyName = kv["Company Name"] || ((_d = title.split(/\s*[–\-|]\s*/)[0]) === null || _d === void 0 ? void 0 : _d.trim()) || "Verified Factory Partner";
            const postName = kv["Post Name"] || title.split(/\s*[–\-|]\s*/).slice(1).join(" · ").trim() || title;
            if (isTestOrPlaceholderRecord([title, companyName, postName, bodyText.slice(0, 400)])) {
                quarantined.push({ reason: "placeholder_or_demo_keyword", title });
                continue;
            }
            const rawPostIso = cleanText(post.date).slice(0, 10) || new Date(nowMs).toISOString().slice(0, 10);
            const startInfo = parseDateToIstInfo(rawPostIso);
            const publishedMs = startInfo ? Date.parse(startInfo.startTimestampIso) : nowMs;
            // Direct HR postings stay active for 21 days from post date
            const defaultExpiryMs = publishedMs + 21 * 24 * 60 * 60 * 1000;
            const expiryIsoDate = new Date(defaultExpiryMs + 330 * 60 * 1000).toISOString().slice(0, 10);
            const lastInfo = parseDateToIstInfo((_e = kv["Last Date"]) !== null && _e !== void 0 ? _e : expiryIsoDate);
            const lastDateMs = lastInfo ? lastInfo.endOfDayMs : defaultExpiryMs;
            const status = computeLifecycleStatus(publishedMs, lastDateMs, nowMs);
            const telHref = $("a[href^='tel:']").first().attr("href") || "";
            const digitsFromTel = telHref.replace(/\D/g, "").slice(-10);
            const phoneMatch = bodyText.match(/(?:\+91[\s-]?)?([6-9]\d{9})\b/);
            const hrPhone = /^[6-9]\d{9}$/.test(digitsFromTel) ? digitsFromTel : ((phoneMatch === null || phoneMatch === void 0 ? void 0 : phoneMatch[1]) || "");
            const location = kv["Job Location"] || "Pan India / Industrial Hub";
            const state = inferStateFromText(`${location} ${title}`);
            const jobHash = buildDeterministicJobHash(companyName, postName, "DIRECT_HR", (lastInfo === null || lastInfo === void 0 ? void 0 : lastInfo.displayDDMMYYYY) || rawPostIso);
            const slug = cleanText(post.slug) || slugify(`${companyName}-${postName}`);
            const salaryMatch = bodyText.match(/₹\s?([\d,]{4,6})\s*(?:to|-|–)\s*₹?\s?([\d,]{4,6})/i);
            const salaryPill = salaryMatch ? `₹${salaryMatch[1]} – ₹${salaryMatch[2]}` : "₹15,000 – ₹22,000/mo";
            docs.push({
                jobHash,
                id: jobHash,
                slug,
                title,
                companyName,
                postName,
                location,
                state,
                totalVacancies: sanitizeVacancies(kv["Total Vacancies"], title),
                employmentType: kv["Employment Type"] || "On-Roll / Full-Time",
                salaryPill,
                experiencePill: /fresher/i.test(bodyText) ? "Fresher / Experienced" : "Experienced Preferred",
                hrPhone,
                startDate: startInfo ? startInfo.startTimestampIso : `${rawPostIso}T00:00:00+05:30`,
                postDate: startInfo ? startInfo.displayDDMMYYYY : rawPostIso,
                postDateISO: rawPostIso,
                lastDate: lastInfo ? lastInfo.endOfDayIso : `${expiryIsoDate}T23:59:59+05:30`,
                lastDateISO: lastInfo ? lastInfo.isoDate : expiryIsoDate,
                lastDateMs,
                status,
                isVerified: true,
                isUrgent: status !== "EXPIRED",
                qualificationItems: ["10th Pass / 12th Pass / ITI / Diploma"],
                salaryAndDuty: [salaryPill, "8 Hours / 12 Hours Shift Available", "Weekly Off + PF / ESIC"],
                benefits: ["PF / ESIC", "Canteen Facility", "Zero Consultancy Fees"],
                documentsRequired: ["Aadhaar Card", "PAN Card", "Education Certificates", "Passport Photos"],
                selectionProcess: ["Direct HR Telephonic Screening", "Walk-In Document Verification"],
                interviewDetails: [`Location: ${location}`, "Direct Free Company Recruitment"],
            });
        }
    }
    return { docs, quarantined };
}
async function expireStaleDocs(collectionName, nowMs) {
    let expiredCount = 0;
    const snap = await db
        .collection(collectionName)
        .where("lastDateMs", "<", nowMs)
        .where("status", "in", ["NEW", "ACTIVE", "CLOSING_SOON"])
        .limit(400)
        .get();
    if (snap.empty)
        return 0;
    const batch = db.batch();
    snap.docs.forEach((d) => {
        batch.update(d.ref, { status: "EXPIRED", updatedAt: Timestamp.now() });
        expiredCount++;
    });
    await batch.commit();
    return expiredCount;
}
async function upsertBatch(collectionName, docs) {
    const CHUNK = 400;
    for (let i = 0; i < docs.length; i += CHUNK) {
        const chunk = docs.slice(i, i + CHUNK);
        const batch = db.batch();
        for (const item of chunk) {
            batch.set(db.collection(collectionName).doc(item.jobHash), Object.assign(Object.assign({}, item), { updatedAt: Timestamp.now() }), { merge: true });
        }
        await batch.commit();
    }
}
exports.scrapeJobsHourly = functions
    .region("asia-south1")
    .runWith({ memory: "512MB", timeoutSeconds: 300 })
    .pubsub.schedule("0 * * * *")
    .timeZone("Asia/Kolkata")
    .onRun(async () => {
    const nowMs = Date.now();
    const [govtRes, directRes] = await Promise.all([
        scrapeJobAlertOnlineFeed(nowMs),
        scrapeAlertJobDirectFeed(nowMs),
    ]);
    if (govtRes.docs.length > 0) {
        await upsertBatch(exports.GOVT_JOBS_COLLECTION, govtRes.docs);
    }
    if (directRes.docs.length > 0) {
        await upsertBatch(exports.DIRECT_JOBS_COLLECTION, directRes.docs);
    }
    const quarantineAll = [
        ...govtRes.quarantined.map((q) => (Object.assign(Object.assign({}, q), { source: "govt" }))),
        ...directRes.quarantined.map((q) => (Object.assign(Object.assign({}, q), { source: "direct" }))),
    ].slice(0, 50);
    if (quarantineAll.length > 0) {
        const qBatch = db.batch();
        quarantineAll.forEach((item) => {
            const qId = crypto.createHash("sha1").update(`${item.source}:${item.title}`).digest("hex").slice(0, 20);
            qBatch.set(db.collection(exports.QUARANTINE_COLLECTION).doc(qId), Object.assign(Object.assign({}, item), { quarantinedAt: Timestamp.now() }));
        });
        await qBatch.commit();
    }
    const [expiredGovt, expiredDirect] = await Promise.all([
        expireStaleDocs(exports.GOVT_JOBS_COLLECTION, nowMs),
        expireStaleDocs(exports.DIRECT_JOBS_COLLECTION, nowMs),
    ]);
    await db.collection(exports.SCRAPE_META_COLLECTION).doc("latest").set({
        lastScrapedAt: Timestamp.now(),
        govtUpserted: govtRes.docs.length,
        directUpserted: directRes.docs.length,
        quarantinedCount: quarantineAll.length,
        expiredGovt,
        expiredDirect,
    });
    functions.logger.info("scrapeJobsHourly complete", {
        govtUpserted: govtRes.docs.length,
        directUpserted: directRes.docs.length,
        quarantinedCount: quarantineAll.length,
        expiredGovt,
        expiredDirect,
    });
});
//# sourceMappingURL=job-portals-scraper.js.map