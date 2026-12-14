const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const DEMO_RE = /\b(demo|test post|sample|lorem|final demo|dummy)\b/i;
const BAD_HOSTS = [
  "rozgarnews.com",
  "jobalertonline.com",
  "freejobalert.com",
  "indgovtjobs.net",
  "alertjob.in",
];

function cleanText(raw) {
  return String(raw || "")
    .replace(/&#0?38;|&amp;/g, "&")
    .replace(/&#8211;|&ndash;/g, "–")
    .replace(/&#8217;|&rsquo;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function makeHash(a, b, c, d) {
  const n = (v) => cleanText(v).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  return crypto.createHash("sha256").update(`${n(a)}|${n(b)}|${n(c)}|${n(d)}`).digest("hex").slice(0, 24);
}

function cleanExternalLink(url, fallbackOfficial) {
  const u = cleanText(url);
  if (!u || !/^https?:\/\//i.test(u)) return fallbackOfficial || "";
  try {
    const parsed = new URL(u);
    const host = parsed.hostname.toLowerCase();
    if (host.includes("rozgarnews.com") || u.toLowerCase().includes("rozgarnews.com")) return fallbackOfficial || "";
    const isPdf = parsed.pathname.toLowerCase().endsWith(".pdf");
    if (!isPdf && BAD_HOSTS.some((b) => host === b || host.endsWith("." + b))) {
      return fallbackOfficial || "";
    }
    return u;
  } catch {
    return fallbackOfficial || "";
  }
}

function sanitizeQualification(q) {
  const t = cleanText(q);
  if (!t) return "Check Official Notification";
  if (/^\d{1,2}[-/.]\d{1,2}[-/.]20\d{2}$/.test(t)) return "Check Official Notification";
  if (/^\d{1,6}\s*(posts?|vacanc(?:y|ies)|seats?)?$/i.test(t)) return "Check Official Notification";
  return t;
}

function parseIsoDate(raw) {
  const t = cleanText(raw);
  if (!t) return "";
  let m = t.match(/\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b/);
  if (m) return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  m = t.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](20\d{2})\b/);
  if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  const months = {
    jan: "01", january: "01", feb: "02", february: "02", mar: "03", march: "03",
    apr: "04", april: "04", may: "05", jun: "06", june: "06", jul: "07", july: "07",
    aug: "08", august: "08", sep: "09", sept: "09", september: "09",
    oct: "10", october: "10", nov: "11", november: "11", dec: "12", december: "12",
  };
  m = t.match(/\b(\d{1,2})\s+([A-Za-z]{3,9})[,\s]+(20\d{2})\b/);
  if (m && months[m[2].toLowerCase()]) {
    return `${m[3]}-${months[m[2].toLowerCase()]}-${m[1].padStart(2, "0")}`;
  }
  return "";
}

function sanitizeJobsDataset(relJsonPath, relFeedPath, label) {
  const p = path.resolve(__dirname, relJsonPath);
  if (!fs.existsSync(p)) return;
  const raw = JSON.parse(fs.readFileSync(p, "utf8"));
  const todayIso = new Date().toISOString().slice(0, 10);
  const cleaned = raw
    .filter((j) => !DEMO_RE.test(`${j.title || ""} ${j.recruitmentBoard || ""} ${j.summary || ""}`))
    .map((j) => {
      const fullOrg = cleanText(j.recruitmentBoard || j.shortBoard || "Government Recruitment Board");
      const lastIso = j.lastDateISO || parseIsoDate(j.lastDate);
      const links = j.importantLinks || {};
      const safeOfficialSite = cleanExternalLink(links.officialWebsite, "");
      const safePdf = cleanExternalLink(links.officialNotificationPdf, safeOfficialSite);
      const safeApply = cleanExternalLink(links.applyOnline, safeOfficialSite || safePdf);
      return {
        ...j,
        jobHash: j.jobHash || makeHash(fullOrg, j.postName || j.title, j.advtNo, j.lastDate),
        recruitmentBoard: fullOrg,
        shortBoard: fullOrg,
        qualification: sanitizeQualification(j.qualification),
        lastDateISO: lastIso,
        importantLinks: {
          ...links,
          officialWebsite: safeOfficialSite,
          officialNotificationPdf: safePdf,
          applyOnline: safeApply,
          ...(links.admitCardUrl ? { admitCardUrl: cleanExternalLink(links.admitCardUrl, safeOfficialSite) } : {}),
          ...(links.resultUrl ? { resultUrl: cleanExternalLink(links.resultUrl, safeOfficialSite) } : {}),
        },
      };
    })
    .filter((j) => !j.lastDateISO || j.lastDateISO >= todayIso);

  fs.writeFileSync(p, JSON.stringify(cleaned, null, 2) + "\n", "utf8");
  fs.writeFileSync(path.resolve(__dirname, relFeedPath), JSON.stringify(cleaned) + "\n", "utf8");
  console.log(`${label} sanitized: ${raw.length} -> ${cleaned.length}`);
}

function sanitizeJobsPortal() {
  sanitizeJobsDataset("../jobs-portal/data/jobs.json", "../jobs-portal/public/jobs-feed.json", "jobs-portal");
  sanitizeJobsDataset("../freejobsalert-portal/data/jobs.json", "../freejobsalert-portal/public/jobs-feed.json", "freejobsalert-portal");
}

function sanitizeGovtJobsPortal() {
  const p = path.resolve(__dirname, "../govtjobsalerts-portal/data/govt-jobs.json");
  const raw = JSON.parse(fs.readFileSync(p, "utf8"));
  const cleaned = raw
    .filter((j) => !DEMO_RE.test(`${j.title || ""} ${j.organization || ""} ${j.summary || ""}`))
    .map((j) => {
      const org = cleanText(j.organization || "Govt Recruitment Board");
      const lastIso = j.lastDateISO || parseIsoDate(j.lastDate);
      const filteredLinks = (j.importantLinks || [])
        .map((l) => ({ ...l, url: cleanExternalLink(l.url, "") }))
        .filter((l) => Boolean(l.url) && !/(rozgarnews|instagram|telegram|whatsapp|follow\s+|join\s+now)/i.test(l.label || ""));
      const PROMO_ROW_RE = /(rozgarnews|jobalertonline|freejobalert|indgovtjobs|instagram|telegram|whatsapp|youtube|follow\s+|join\s+now)/i;
      const filteredFees = (j.applicationFee || []).filter((f) => !PROMO_ROW_RE.test(`${f.category || ""} ${f.amount || ""}`));
      const filteredDates = (j.importantDates || []).filter((d) => !PROMO_ROW_RE.test(`${d.event || ""} ${d.date || ""}`));
      return {
        ...j,
        jobHash: j.jobHash || makeHash(org, j.postName || j.title, "", j.lastDate),
        organization: org,
        qualification: sanitizeQualification(j.qualification),
        lastDateISO: lastIso,
        applicationFee: filteredFees,
        importantDates: filteredDates,
        importantLinks: filteredLinks,
      };
    })
    .filter((j) => !j.lastDateISO || j.lastDateISO >= new Date().toISOString().slice(0, 10));

  fs.writeFileSync(p, JSON.stringify(cleaned, null, 2) + "\n", "utf8");

  // Rebuild clean sitemap excluding purged demo URL
  const sitemapPath = path.resolve(__dirname, "../govtjobsalerts-portal/public/sitemap.xml");
  const today = new Date().toISOString().slice(0, 10);
  const SITE_URL = "https://govtjobsalerts.dutype.in";
  const staticPaths = [
    { loc: `${SITE_URL}/`, prio: "1.0", freq: "daily" },
    { loc: `${SITE_URL}/tools/age-calculator`, prio: "0.8", freq: "monthly" },
    { loc: `${SITE_URL}/tools/marks-calculator`, prio: "0.8", freq: "monthly" },
    { loc: `${SITE_URL}/tools/image-compressor`, prio: "0.8", freq: "monthly" },
  ];
  const urls = [
    ...staticPaths.map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.freq}</changefreq>\n    <priority>${u.prio}</priority>\n  </url>`),
    ...cleaned.map((j) => `  <url>\n    <loc>${SITE_URL}/jobs/${j.slug}</loc>\n    <lastmod>${j.postDateISO || today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.85</priority>\n  </url>`),
  ];
  fs.writeFileSync(sitemapPath, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`, "utf8");
  console.log(`govtjobsalerts-portal sanitized: ${raw.length} -> ${cleaned.length}`);
}

function sanitizeAlertJobsPortal() {
  const p = path.resolve(__dirname, "../jobalerts-portal/data/alert-jobs.json");
  const raw = JSON.parse(fs.readFileSync(p, "utf8"));
  const cleaned = raw
    .filter((j) => !DEMO_RE.test(`${j.title || ""} ${j.companyName || ""} ${j.postName || ""}`))
    .map((j) => {
      const postDateMs = Date.parse(`${j.postDateISO || "2026-11-28"}T00:00:00+05:30`);
      const expiryIso = new Date((Number.isNaN(postDateMs) ? Date.now() : postDateMs) + 30 * 86400000)
        .toISOString()
        .slice(0, 10);
      return {
        ...j,
        jobHash: j.jobHash || makeHash(j.companyName, j.postName, "DIRECT_HR", j.postDate),
        lastDateISO: j.lastDateISO || expiryIso,
      };
    });

  fs.writeFileSync(p, JSON.stringify(cleaned, null, 2) + "\n", "utf8");
  console.log(`jobalerts-portal sanitized: ${raw.length} -> ${cleaned.length}`);
}

sanitizeJobsPortal();
sanitizeGovtJobsPortal();
sanitizeAlertJobsPortal();
