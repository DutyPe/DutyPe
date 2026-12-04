/**
 * DutyPe Job Alerts Deep Multi-State Scraper (scripts/scrape-jobs.js)
 *
 * Stage 1: Scrapes All-India & State-by-State recruitment boards from:
 *   - FreeJobAlert (All India, Bank, Railway, Police/Defence, 10th/12th Pass, Admit Cards, Results + State portals)
 *   - Telangana IndGovtJobs (TS / Central Hyderabad recruitments)
 *
 * Stage 2: Follows every notification's detail screen URL to extract real:
 *   - Organization, Advt/Notice No, Post Name, Total Vacancies, Qualification
 *   - Important Dates (Notification Date, Apply Start Date, Last Date, Fee Last Date, Exam Date)
 *   - Application Fee breakdown (General/OBC, SC/ST/PwBD, Female, Payment Mode)
 *   - Age Limit (Min/Max Age, Age As On, Relaxation)
 *   - Salary / Pay Scale & Post-wise Vacancy table
 *   - Selection Process, How to Apply, and Direct Official Links (Apply Online, Notification PDF, Official Website)
 *
 * Safe-by-default: network errors log warnings and preserve curated/enriched jobs.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const axios = require("axios");
const cheerio = require("cheerio");

const DATA_PATH = path.resolve(__dirname, "../data/jobs.json");
const SITEMAP_PATH = path.resolve(__dirname, "../public/sitemap.xml");
const ROBOTS_PATH = path.resolve(__dirname, "../public/robots.txt");
const SITE_URL = "https://jobs.dutype.in";

const STATE_SLUGS_FOR_SITEMAP = [
  "all-india", "telangana", "andhra-pradesh", "karnataka", "tamil-nadu", "kerala",
  "maharashtra", "gujarat", "rajasthan", "goa", "delhi", "uttar-pradesh", "bihar",
  "west-bengal", "odisha", "jharkhand", "madhya-pradesh", "chhattisgarh", "punjab",
  "haryana", "himachal-pradesh", "uttarakhand", "assam", "arunachal-pradesh",
  "manipur", "meghalaya", "mizoram", "nagaland", "sikkim", "tripura",
  "jammu-and-kashmir", "ladakh", "chandigarh", "puducherry",
  "andaman-and-nicobar", "dadra-and-nagar-haveli-and-daman-and-diu", "lakshadweep"
];

const FREEJOBALERT_SOURCES = [
  { url: "https://www.freejobalert.com/government-jobs/", state: "All India", defaultCategory: "All India Govt Jobs", limit: 14 },
  { url: "https://www.freejobalert.com/bank-jobs/", state: "All India", defaultCategory: "Bank Jobs", limit: 10 },
  { url: "https://www.freejobalert.com/railway-jobs/", state: "All India", defaultCategory: "Railway Jobs", limit: 10 },
  { url: "https://www.freejobalert.com/police-defence-jobs/", state: "All India", defaultCategory: "All India Govt Jobs", limit: 8 },
  { url: "https://www.freejobalert.com/admit-card/", state: "All India", defaultCategory: "Admit Cards", limit: 10 },
  { url: "https://www.freejobalert.com/exam-results/", state: "All India", defaultCategory: "Results", limit: 10 },
  { url: "https://www.freejobalert.com/search-jobs/10th-pass-government-jobs/", state: "All India", defaultCategory: "10th / 12th Pass", limit: 8 },
  { url: "https://www.freejobalert.com/search-jobs/12th-pass-government-jobs/", state: "All India", defaultCategory: "10th / 12th Pass", limit: 8 },
  // State-by-state portals across India
  { url: "https://www.freejobalert.com/telangana-government-jobs/", state: "Telangana", defaultCategory: "State Govt (TS / AP)", limit: 10 },
  { url: "https://www.freejobalert.com/ap-government-jobs/", state: "Andhra Pradesh", defaultCategory: "State Govt (TS / AP)", limit: 10 },
  { url: "https://www.freejobalert.com/karnataka-government-jobs/", state: "Karnataka", defaultCategory: "All India Govt Jobs", limit: 8 },
  { url: "https://www.freejobalert.com/tn-government-jobs/", state: "Tamil Nadu", defaultCategory: "All India Govt Jobs", limit: 8 },
  { url: "https://www.freejobalert.com/kerala-government-jobs/", state: "Kerala", defaultCategory: "All India Govt Jobs", limit: 7 },
  { url: "https://www.freejobalert.com/maharashtra-government-jobs/", state: "Maharashtra", defaultCategory: "All India Govt Jobs", limit: 8 },
  { url: "https://www.freejobalert.com/gujarat-government-jobs/", state: "Gujarat", defaultCategory: "All India Govt Jobs", limit: 7 },
  { url: "https://www.freejobalert.com/rajasthan-government-jobs/", state: "Rajasthan", defaultCategory: "All India Govt Jobs", limit: 7 },
  { url: "https://www.freejobalert.com/delhi-government-jobs/", state: "Delhi", defaultCategory: "All India Govt Jobs", limit: 8 },
  { url: "https://www.freejobalert.com/up-government-jobs/", state: "Uttar Pradesh", defaultCategory: "All India Govt Jobs", limit: 8 },
  { url: "https://www.freejobalert.com/bihar-government-jobs/", state: "Bihar", defaultCategory: "All India Govt Jobs", limit: 7 },
  { url: "https://www.freejobalert.com/wb-government-jobs/", state: "West Bengal", defaultCategory: "All India Govt Jobs", limit: 7 },
  { url: "https://www.freejobalert.com/odisha-government-jobs/", state: "Odisha", defaultCategory: "All India Govt Jobs", limit: 6 },
  { url: "https://www.freejobalert.com/jharkhand-government-jobs/", state: "Jharkhand", defaultCategory: "All India Govt Jobs", limit: 6 },
  { url: "https://www.freejobalert.com/mp-government-jobs/", state: "Madhya Pradesh", defaultCategory: "All India Govt Jobs", limit: 7 },
  { url: "https://www.freejobalert.com/chhattisgarh-government-jobs/", state: "Chhattisgarh", defaultCategory: "All India Govt Jobs", limit: 6 },
  { url: "https://www.freejobalert.com/punjab-government-jobs/", state: "Punjab", defaultCategory: "All India Govt Jobs", limit: 6 },
  { url: "https://www.freejobalert.com/haryana-government-jobs/", state: "Haryana", defaultCategory: "All India Govt Jobs", limit: 6 },
  { url: "https://www.freejobalert.com/hp-government-jobs/", state: "Himachal Pradesh", defaultCategory: "All India Govt Jobs", limit: 5 },
  { url: "https://www.freejobalert.com/uttarakhand-government-jobs/", state: "Uttarakhand", defaultCategory: "All India Govt Jobs", limit: 5 },
  { url: "https://www.freejobalert.com/assam-government-jobs/", state: "Assam", defaultCategory: "All India Govt Jobs", limit: 6 },
  { url: "https://www.freejobalert.com/jk-government-jobs/", state: "Jammu and Kashmir", defaultCategory: "All India Govt Jobs", limit: 5 },
  { url: "https://www.freejobalert.com/goa-government-jobs/", state: "Goa", defaultCategory: "All India Govt Jobs", limit: 4 },
  { url: "https://www.freejobalert.com/chandigarh-government-jobs/", state: "Chandigarh", defaultCategory: "All India Govt Jobs", limit: 4 },
  { url: "https://www.freejobalert.com/pondicherry-government-jobs/", state: "Puducherry", defaultCategory: "All India Govt Jobs", limit: 4 },
  { url: "https://www.freejobalert.com/ladakh-government-jobs/", state: "Ladakh", defaultCategory: "All India Govt Jobs", limit: 4 },
  { url: "https://www.freejobalert.com/tripura-government-jobs/", state: "Tripura", defaultCategory: "All India Govt Jobs", limit: 4 },
  { url: "https://www.freejobalert.com/meghalaya-government-jobs/", state: "Meghalaya", defaultCategory: "All India Govt Jobs", limit: 4 },
  { url: "https://www.freejobalert.com/manipur-government-jobs/", state: "Manipur", defaultCategory: "All India Govt Jobs", limit: 4 },
  { url: "https://www.freejobalert.com/mizoram-government-jobs/", state: "Mizoram", defaultCategory: "All India Govt Jobs", limit: 4 },
  { url: "https://www.freejobalert.com/nagaland-government-jobs/", state: "Nagaland", defaultCategory: "All India Govt Jobs", limit: 4 },
  { url: "https://www.freejobalert.com/sikkim-government-jobs/", state: "Sikkim", defaultCategory: "All India Govt Jobs", limit: 4 },
  { url: "https://www.freejobalert.com/arunachal-pradesh-government-jobs/", state: "Arunachal Pradesh", defaultCategory: "All India Govt Jobs", limit: 4 }
];

const INDGOVT_SOURCES = [
  { url: "https://telangana.indgovtjobs.net/", state: "Telangana", defaultCategory: "State Govt (TS / AP)", limit: 15 }
];

const http = axios.create({
  timeout: 18000,
  headers: {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-IN,en;q=0.9"
  }
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchWithRetry(url, retries = 1) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      if (attempt > 0) await sleep(900 * attempt);
      return await http.get(url);
    } catch (err) {
      lastErr = err;
      const status = err.response && err.response.status;
      if (status === 404) throw err;
    }
  }
  throw lastErr;
}

function cleanText(str) {
  return String(str || "").replace(/\s+/g, " ").trim();
}

function slugify(str) {
  return cleanText(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 78);
}

function makeUniqueId(slug) {
  const hash = crypto.createHash("sha1").update(slug).digest("hex").slice(0, 8);
  return `${slug.slice(0, 28)}-${hash}`;
}

const MONTHS = {
  jan: "01", january: "01",
  feb: "02", february: "02",
  mar: "03", march: "03",
  apr: "04", april: "04",
  may: "05",
  jun: "06", june: "06",
  jul: "07", july: "07",
  aug: "08", august: "08",
  sep: "09", sept: "09", september: "09",
  oct: "10", october: "10",
  nov: "11", november: "11",
  dec: "12", december: "12"
};

function parseFlexibleDate(raw) {
  const text = cleanText(raw);
  if (!text) return null;

  // DD/MM/YYYY or DD-MM-YYYY
  let m = text.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](20\d{2})/);
  if (m) {
    const d = m[1].padStart(2, "0");
    const mo = m[2].padStart(2, "0");
    const y = m[3];
    return { ddmmyyyy: `${d}-${mo}-${y}`, iso: `${y}-${mo}-${d}` };
  }

  // DD/MM/YY (e.g. 28/11/26)
  m = text.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2})\b/);
  if (m) {
    const d = m[1].padStart(2, "0");
    const mo = m[2].padStart(2, "0");
    const y = `20${m[3]}`;
    return { ddmmyyyy: `${d}-${mo}-${y}`, iso: `${y}-${mo}-${d}` };
  }

  // "24 November 2026" or "07-Dec-2026" or "1 December 2026"
  m = text.match(/(\d{1,2})[\s\-]+([A-Za-z]+)[\s,\-]+(20\d{2})/);
  if (m && MONTHS[m[2].toLowerCase()]) {
    const d = m[1].padStart(2, "0");
    const mo = MONTHS[m[2].toLowerCase()];
    const y = m[3];
    return { ddmmyyyy: `${d}-${mo}-${y}`, iso: `${y}-${mo}-${d}` };
  }

  return null;
}

function formatDateDDMMYYYY(date) {
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const y = date.getFullYear();
  return `${d}-${m}-${y}`;
}

function formatDateISO(date) {
  return date.toISOString().slice(0, 10);
}

function inferCategory(title, qual, defaultCategory) {
  if (defaultCategory === "Admit Cards" || defaultCategory === "Results") return defaultCategory;
  const lower = `${title} ${qual}`.toLowerCase();
  if (/admit card|hall ticket|call letter|intimation slip/.test(lower)) return "Admit Cards";
  if (/result|merit list|cutoff|cut off|scorecard|score card/.test(lower)) return "Results";
  if (/railway|rrb|rrc|loco pilot|ntpc|group d|act apprentice/.test(lower)) return "Railway Jobs";
  if (/bank|ibps|sbi|rbi|nabard|sidbi|canara|pnb|ugb|exim bank|\bbob\b/.test(lower)) return "Bank Jobs";
  if (/\b10th\b|\b12th\b|\b8th\b|matric|mts|gds|constable/.test(lower) && defaultCategory !== "State Govt (TS / AP)") {
    return "10th / 12th Pass";
  }
  return defaultCategory || "All India Govt Jobs";
}

function inferQualTags(qualText, titleText) {
  const lower = `${qualText} ${titleText}`.toLowerCase();
  const tags = [];
  if (/\b10th\b|ssc|matric|8th|7th|mts|gds/.test(lower)) tags.push("10th");
  if (/\b12th\b|inter|10\+2|chsl|class 12/.test(lower)) tags.push("12th");
  if (/iti|diploma|polytechnic|apprentice/.test(lower)) tags.push("ITI/Diploma");
  if (/graduate|degree|b\.tech|b\.e\b|b\.sc|b\.com|b\.a\b|mbbs|post graduate|m\.sc|m\.a|m\.tech|phd|pg|any degree|retired/.test(lower) || tags.length === 0) {
    tags.push("Graduate");
  }
  return Array.from(new Set(tags));
}

function parseSalaryRange(salaryStr) {
  const matches = [...String(salaryStr || "").replace(/,/g, "").matchAll(/\b(\d{4,6})\b/g)].map((m) => Number(m[1]));
  const plausible = matches.filter((n) => n >= 7000 && n <= 350000);
  if (plausible.length >= 2) return [Math.min(...plausible), Math.max(...plausible)];
  if (plausible.length === 1) return [plausible[0], Math.round(plausible[0] * 1.4)];
  return [21700, 69100];
}

function isNonOfficialUrl(url) {
  const u = (url || "").toLowerCase();
  return (
    !u ||
    u === "#" ||
    u.startsWith("javascript:") ||
    u.includes("rozgarnews.com") ||
    u.includes("whatsapp.com") ||
    u.includes("t.me/") ||
    u.includes("telegram") ||
    u.includes("play.google.com") ||
    u.includes("apps.apple.com") ||
    u.includes("facebook.com") ||
    u.includes("instagram.com") ||
    u.includes("twitter.com") ||
    u.includes("x.com") ||
    u.includes("youtube.com") ||
    u.includes("amazon.in") ||
    u.includes("amzn.to") ||
    u.includes("flipkart.com") ||
    u.includes("freejobalert.com") ||
    u.includes("jobalertonline.com") ||
    u.includes("indgovtjobs.net")
  );
}

const DEMO_PLACEHOLDER_RE = /\b(demo|test post|sample|lorem|final demo|dummy)\b/i;

function computeJobHash(orgName, postTitle, advtNo, lastDate) {
  const n = (v) => cleanText(v).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  return crypto.createHash("sha256").update(`${n(orgName)}|${n(postTitle)}|${n(advtNo)}|${n(lastDate)}`).digest("hex").slice(0, 24);
}

function extractVacancyCountText(titleOrText) {
  const m = String(titleOrText || "").match(/(\d[\d,]*)\s*(posts?|vacanc(?:y|ies)?|openings?)/i);
  if (m) return `${m[1]} Posts`;
  return "";
}

/**
 * Stage 2: Fetch and parse a real notification detail screen (FreeJobAlert or IndGovtJobs)
 * to extract exact Dates, Fees, Age Limit, Salary, Vacancy Table, Selection, and Official Links.
 */
async function enrichFromDetailPage(item) {
  try {
    await sleep(90);
    const res = await fetchWithRetry(item.sourceUrl, 1);
    const $ = cheerio.load(res.data);

    const meta = {};
    const dates = {};
    const fee = {};
    const age = {};
    const vacancyRows = [];
    let salaryText = "";
    const links = {
      applyOnline: "",
      officialNotificationPdf: "",
      officialWebsite: "",
      admitCardUrl: "",
      resultUrl: ""
    };

    const pageH1 = cleanText($("h1").first().text());
    if (pageH1 && pageH1.length > 10 && !/latest .* government job notifications/i.test(pageH1)) {
      meta.h1 = pageH1;
    }

    $("table").each((_, table) => {
      const rows = [];
      $("tr", table).each((__, tr) => {
        const rowCells = [];
        $("th, td", tr).each((___, cell) => {
          rowCells.push(cleanText($(cell).text()));
        });
        if (rowCells.length >= 2) rows.push(rowCells);
      });

      if (rows.length === 0) return;
      const header = rows[0].map((c) => c.toLowerCase());
      const headerJoined = header.join(" | ");

      // 1. Key-Value tables (or Event/Date, Age Criteria/Details 2-col tables)
      const isKvTable = rows.every((r) => r.length === 2);
      if (isKvTable) {
        for (const [rawKey, rawVal] of rows) {
          const k = rawKey.toLowerCase();
          const v = cleanText(rawVal);
          if (!v || v === "–" || v === "-" || /^(details|date and time|link)$/i.test(v)) continue;

          if (k === "organization" || k === "organisation" || k === "recruitment authority" || k === "recruiting railway") {
            meta.org = meta.org || v;
          }
          if (k.includes("advertisement") || k.includes("advt") || k.includes("employment notice")) meta.advtNo = v;
          if (k === "post name" || k === "posts" || (k.includes("post name") && !k.includes("total"))) {
            meta.postName = meta.postName || v;
          }
          if (k.includes("total vacanc") || k === "vacancies") meta.vacancies = meta.vacancies || v;
          if (k.includes("qualification") || k === "eligibility") meta.qualification = meta.qualification || v;
          if (k.includes("salary") || k.includes("pay scale") || k.includes("stipend") || k.includes("remuneration")) {
            salaryText = salaryText || v;
          }

          // Important Dates
          if (k.includes("notification") && k.includes("date")) dates.notificationDate = dates.notificationDate || v;
          if ((k.includes("start") || k.includes("opening") || k.includes("commence")) && k.includes("date")) {
            dates.applyStartDate = dates.applyStartDate || v;
          }
          if (k.includes("last date") && !k.includes("fee")) dates.lastDate = dates.lastDate || v;
          if (k.includes("fee") && k.includes("last")) dates.feeLastDate = dates.feeLastDate || v;
          if ((k.includes("exam") || k.includes("trial") || k.includes("interview")) && (k.includes("date") || k.includes("expected"))) {
            dates.examDate = dates.examDate || v;
          }
          if (k.includes("admit card") && !k.includes("download")) dates.admitCardDate = dates.admitCardDate || v;

          // Application Fee (2-col style)
          if (k.includes("general") || k.includes("ur") || k.includes("obc") || k.includes("all candidates")) {
            fee.generalObc = fee.generalObc || v;
          }
          if (k.includes("sc / st") || k.includes("sc/st") || k.includes("pwbd") || k.includes("pwd") || k.includes("ex-servicemen")) {
            fee.scStPwd = fee.scStPwd || v;
          }
          if (k.includes("female") || k.includes("women")) fee.female = fee.female || v;
          if (k.includes("payment mode") || k.includes("mode of payment")) fee.paymentMode = v;
          if (k === "application fee" && !fee.generalObc) fee.generalObc = v;

          // Age Limit
          if (k.includes("minimum age") || k.includes("min age")) age.minAge = v;
          if (k.includes("maximum age") || k.includes("max age") || k.includes("upper age")) age.maxAge = v;
          if (k.includes("age") && (k.includes("as on") || k.includes("cut-off") || k.includes("calculation") || k.includes("reckon"))) {
            age.ageAsOn = v;
          }
          if (k.includes("relaxation")) age.relaxationNote = v;
        }
      }

      // 2. Application Fee multi-column table (e.g., Candidate Category | Application Fee | Refund)
      if (headerJoined.includes("application fee") || (headerJoined.includes("category") && headerJoined.includes("fee"))) {
        const feeColIdx = header.findIndex((h) => h.includes("fee"));
        const valIdx = feeColIdx >= 1 ? feeColIdx : 1;
        for (const row of rows.slice(1)) {
          const cat = (row[0] || "").toLowerCase();
          const val = cleanText(row[valIdx]);
          if (!val) continue;
          if (cat.includes("general") || cat.includes("all candidates") || cat.includes("obc") || cat.includes("ews") || cat.includes("ur")) {
            fee.generalObc = fee.generalObc || val;
          } else if (cat.includes("sc") || cat.includes("st") || cat.includes("pwbd") || cat.includes("pwd") || cat.includes("ebc")) {
            fee.scStPwd = fee.scStPwd || val;
          } else if (cat.includes("female") || cat.includes("women")) {
            fee.female = fee.female || val;
          }
        }
      }

      // 3. Pay Scale / Qualification multi-col table
      if (headerJoined.includes("pay scale") || headerJoined.includes("basic pay") || headerJoined.includes("salary")) {
        const payColIdx = header.findIndex((h) => h.includes("pay") || h.includes("salary"));
        const qualColIdx = header.findIndex((h) => h.includes("qualification") || h.includes("eligibility"));
        const pays = [];
        const quals = [];
        for (const row of rows.slice(1)) {
          if (payColIdx >= 0 && row[payColIdx]) pays.push(row[payColIdx]);
          if (qualColIdx >= 0 && row[qualColIdx]) quals.push(row[qualColIdx]);
        }
        if (pays.length && !salaryText) {
          salaryText = pays.length > 1 ? `${pays[0]} to ${pays[pays.length - 1]}` : pays[0];
        }
        if (quals.length && !meta.qualification) {
          meta.qualification = Array.from(new Set(quals)).join(" / ");
        }
      }

      // 4. Vacancy Details table
      const hasVacHeader =
        (headerJoined.includes("post") || headerJoined.includes("discipline") || headerJoined.includes("game") || headerJoined.includes("trade") || headerJoined.includes("branch")) &&
        (headerJoined.includes("vacanc") || headerJoined.includes("total") || headerJoined.includes("posts"));
      if (hasVacHeader && !headerJoined.includes("post date")) {
        const hasSlNo = /^sl\.?\s*no|^s\.?\s*no|^#$/i.test(rows[0][0] || "");
        const vacCol = header.findIndex((h) => h.includes("vacanc") || h === "total" || h.includes("posts"));
        const payCol = header.findIndex((h) => h.includes("pay") || h.includes("salary"));
        const qualCol = header.findIndex((h) => h.includes("qualification") || h.includes("eligibility"));

        for (const row of rows.slice(1, 14)) {
          if (/^total$/i.test(row[0]) || /^total$/i.test(row[1] || "")) continue;
          const postParts = [];
          const startCol = hasSlNo ? 1 : 0;
          for (let c = startCol; c < row.length; c++) {
            if (c === vacCol || c === payCol || c === qualCol) continue;
            if (row[c]) postParts.push(row[c]);
          }
          const postName = postParts.join(" — ") || row[startCol] || row[0];
          const totalPosts = vacCol >= 0 ? row[vacCol] : row[row.length - 1];
          const rowPay = payCol >= 0 ? row[payCol] : salaryText;
          const rowQual = qualCol >= 0 ? row[qualCol] : "";
          if (postName && postName.length <= 120) {
            vacancyRows.push({
              postName,
              totalPosts: /\d/.test(totalPosts) ? `${totalPosts}` : item.totalVacancies,
              payScale: rowPay || salaryText || "As per Official Pay Matrix",
              eligibility: rowQual || meta.qualification || item.qualification
            });
          }
        }
      }

      // 5. Important Links table
      if (headerJoined.includes("link") || headerJoined.includes("details")) {
        $("tr", table).each((__, tr) => {
          const rowText = cleanText($(tr).text()).toLowerCase();
          const anchors = $("a", tr);
          anchors.each((___, aEl) => {
            const href = cleanText($(aEl).attr("href"));
            if (!href || !href.startsWith("http") || isNonOfficialUrl(href)) return;
            if (rowText.includes("apply online") || rowText.includes("registration") || rowText.includes("application form")) {
              links.applyOnline = links.applyOnline || href;
            } else if (rowText.includes("notification") || rowText.includes("advertisement") || href.toLowerCase().includes(".pdf")) {
              links.officialNotificationPdf = links.officialNotificationPdf || href;
            } else if (rowText.includes("admit card") || rowText.includes("hall ticket")) {
              links.admitCardUrl = links.admitCardUrl || href;
            } else if (rowText.includes("result") || rowText.includes("score card") || rowText.includes("merit list")) {
              links.resultUrl = links.resultUrl || href;
            } else if (rowText.includes("official website") || rowText.includes("website")) {
              links.officialWebsite = links.officialWebsite || href;
            } else {
              links.officialWebsite = links.officialWebsite || href;
            }
          });
        });
      }
    });

    // Scan remaining article links for official PDFs or .gov.in/.nic.in/.edu.in/.ac.in/.org links
    $("article a, .entry-content a, main a, a").each((_, a) => {
      const href = cleanText($(a).attr("href"));
      const text = cleanText($(a).text()).toLowerCase();
      if (!href || !href.startsWith("http") || isNonOfficialUrl(href)) return;
      if (!links.officialNotificationPdf && (href.toLowerCase().includes(".pdf") || text.includes("notification"))) {
        links.officialNotificationPdf = href;
      } else if (!links.applyOnline && (text.includes("apply online") || text.includes("official apply"))) {
        links.applyOnline = href;
      } else if (!links.officialWebsite && (text.includes("official website") || /\.(gov|nic|edu|ac)\.in/i.test(href) || /\.org(\/|$)/i.test(href))) {
        links.officialWebsite = href;
      }
    });

    // Selection Process & How to Apply headings
    const selectionProcess = [];
    const howToApply = [];
    $("h2, h3, h4, strong").each((_, el) => {
      const heading = cleanText($(el).text()).toLowerCase();
      if (heading.includes("selection process") || heading.includes("mode of selection")) {
        const list = $(el).nextAll("ul, ol").first();
        $("li", list).slice(0, 6).each((__, li) => {
          const t = cleanText($(li).text());
          if (t && t.length > 3) selectionProcess.push(t);
        });
      }
      if (heading.includes("how to apply")) {
        const list = $(el).nextAll("ul, ol").first();
        $("li", list).slice(0, 6).each((__, li) => {
          const t = cleanText($(li).text());
          if (t && t.length > 3) howToApply.push(t);
        });
      }
    });

    const parsedLast = parseFlexibleDate(dates.lastDate) || parseFlexibleDate(item.lastDate);
    const parsedNotif = parseFlexibleDate(dates.notificationDate) || parseFlexibleDate(item.postDate);
    const parsedStart = parseFlexibleDate(dates.applyStartDate);
    const [minSal, maxSal] = parseSalaryRange(salaryText);

    const orgName = meta.org || item.recruitmentBoard;
    const qualFinal = meta.qualification || item.qualification;
    const vacanciesFinal = meta.vacancies
      ? (/post/i.test(meta.vacancies) ? meta.vacancies : `${meta.vacancies} Posts`)
      : item.totalVacancies;
    const lastDateStr = parsedLast ? parsedLast.ddmmyyyy : (dates.lastDate || item.lastDate);
    const titleFinal = (meta.h1 && meta.h1.length >= item.title.length) ? meta.h1.slice(0, 145) : item.title;

    const bestSite = links.officialWebsite || links.applyOnline || links.officialNotificationPdf || item.sourceUrl;
    const bestApply =
      item.category === "Admit Cards"
        ? (links.admitCardUrl || links.applyOnline || links.officialWebsite || item.sourceUrl)
        : item.category === "Results"
          ? (links.resultUrl || links.officialNotificationPdf || links.officialWebsite || item.sourceUrl)
          : (links.applyOnline || links.officialWebsite || links.officialNotificationPdf || item.sourceUrl);
    const bestPdf = links.officialNotificationPdf || links.resultUrl || links.admitCardUrl || links.officialWebsite || links.applyOnline || item.sourceUrl;

    // Re-run summary with real enriched values!
    const summaryFinal = `${orgName} has published ${titleFinal} (${vacanciesFinal}) for ${item.state}. Eligibility: ${qualFinal}. Last Date / Update Date: ${lastDateStr}. Check direct Official Notification PDF, Apply Online link, fees, age limit, and post-wise breakdown below.`;

    return {
      ...item,
      jobHash: computeJobHash(orgName, meta.postName || item.postName, meta.advtNo || item.advtNo, lastDateStr),
      title: titleFinal,
      recruitmentBoard: orgName,
      shortBoard: orgName,
      postName: meta.postName || item.postName,
      totalVacancies: vacanciesFinal,
      qualification: qualFinal,
      qualificationTags: inferQualTags(qualFinal, titleFinal),
      advtNo: meta.advtNo || item.advtNo,
      lastDate: lastDateStr,
      lastDateISO: parsedLast ? parsedLast.iso : item.lastDateISO,
      salaryText: salaryText || undefined,
      summary: summaryFinal,
      selectionProcess: selectionProcess.length ? selectionProcess : [
        "Written Exam / Computer Based Test (CBT) / Merit Screening",
        "Skill Test / Trade Test / Interview (if applicable)",
        "Document Verification & Medical Examination"
      ],
      howToApply: howToApply.length ? howToApply : [
        "Download & read the Official Notification PDF linked below carefully.",
        "Verify educational qualification, category-wise vacancy, and age cut-off.",
        "Click Apply Online / Official Website to open the official portal.",
        "Complete registration, upload documents, pay application fee, and submit before closing date."
      ],
      importantDates: {
        notificationDate: parsedNotif ? parsedNotif.ddmmyyyy : item.postDate,
        applyStartDate: parsedStart ? parsedStart.ddmmyyyy : (dates.applyStartDate || item.postDate),
        lastDate: lastDateStr,
        feeLastDate: dates.feeLastDate || lastDateStr,
        examDate: dates.examDate || "To Be Announced",
        ...(dates.admitCardDate ? { admitCardDate: dates.admitCardDate } : {})
      },
      applicationFee: {
        generalObc: fee.generalObc || "Check Official Notification",
        scStPwd: fee.scStPwd || "Nil / Exempted as per Govt Norms",
        female: fee.female || fee.scStPwd || "Check Official Notification",
        paymentMode: fee.paymentMode || "Online / Official Portal"
      },
      ageLimit: {
        minAge: age.minAge || "18 Years",
        maxAge: age.maxAge || "As per Official Rules",
        ageAsOn: age.ageAsOn || lastDateStr,
        relaxationNote: age.relaxationNote || "Age relaxation applicable for SC/ST/OBC/PwBD as per Govt norms."
      },
      vacancyDetails: vacancyRows.length
        ? vacancyRows
        : [
            {
              postName: meta.postName || item.postName,
              totalPosts: vacanciesFinal,
              payScale: salaryText || "As per Official Pay Matrix",
              eligibility: qualFinal
            }
          ],
      importantLinks: {
        applyOnline: bestApply,
        officialNotificationPdf: bestPdf,
        officialWebsite: bestSite,
        ...(links.admitCardUrl ? { admitCardUrl: links.admitCardUrl } : {}),
        ...(links.resultUrl ? { resultUrl: links.resultUrl } : {})
      },
      jobPostingMeta: {
        employmentType: "FULL_TIME",
        baseSalaryMin: minSal,
        baseSalaryMax: maxSal,
        jobLocation: item.state
      }
    };
  } catch (err) {
    const code = (err.response && err.response.status) || err.code || err.message;
    console.warn(`  [DETAIL WARN] ${item.sourceUrl} -> ${code}`);
    return item;
  }
}

/**
 * Header-aware parser for FreeJobAlert tables:
 * - Format A (9 cols): Post Date | Recruitment Board | Job Title | Post Name | Vacancies | Qualification | Advt No | Last Date | More Info
 * - Format B (7 cols): Post Date | Recruitment Board | Exam / Post Name | Qualification | Advt No | Last Date | More Info
 * - Format C (4 cols): Post Date | Recruitment Board | Post/Exam Name | More Information (Admit Cards / Results)
 */
async function scrapeFreeJobAlertList(src) {
  const candidates = [];
  try {
    const res = await fetchWithRetry(src.url, 1);
    const $ = cheerio.load(res.data);

    $("table").each((_, table) => {
      const rows = $("tr", table);
      if (rows.length < 2) return;

      const headerCells = rows
        .first()
        .find("th, td")
        .map((__, c) => cleanText($(c).text()).toLowerCase())
        .get();

      const headerJoined = headerCells.join(" | ");
      const looksLikeListingTable =
        headerJoined.includes("recruitment board") ||
        headerJoined.includes("post date") ||
        headerJoined.includes("more information");

      if (!looksLikeListingTable) return;

      const colIdx = {
        postDate: headerCells.findIndex((h) => h.includes("post date")),
        board: headerCells.findIndex((h) => h.includes("board") || h.includes("company")),
        jobTitle: headerCells.findIndex((h) => h.includes("job title") || h.includes("exam / post") || h.includes("post/exam") || h.includes("recruitment name")),
        postName: headerCells.findIndex((h) => h === "post name"),
        vacancies: headerCells.findIndex((h) => h.includes("vacanc") || h === "posts"),
        qual: headerCells.findIndex((h) => h.includes("qualification") || h.includes("eligibility")),
        advt: headerCells.findIndex((h) => h.includes("advt")),
        lastDate: headerCells.findIndex((h) => h.includes("last date")),
        moreInfo: headerCells.findIndex((h) => h.includes("more info"))
      };

      rows.slice(1).each((__, tr) => {
        if (candidates.length >= src.limit) return;
        const cells = $("td", tr);
        if (cells.length < 4) return;

        const cellText = (i) => (i >= 0 && i < cells.length ? cleanText($(cells[i]).text()) : "");

        const postDateRaw = cellText(colIdx.postDate >= 0 ? colIdx.postDate : 0);
        const board = cellText(colIdx.board >= 0 ? colIdx.board : 1);
        const titleCellIdx = colIdx.jobTitle >= 0 ? colIdx.jobTitle : 2;
        const jobTitleCell = $(cells[titleCellIdx]);
        const jobTitle = cleanText(jobTitleCell.text());

        const rawPostName = cellText(colIdx.postName);
        const postName = rawPostName || jobTitle;
        const rawVacancies = cellText(colIdx.vacancies) || extractVacancyCountText(jobTitle) || (colIdx.vacancies === -1 ? "Official Update" : "Various Posts");
        const qual = cellText(colIdx.qual) || (src.defaultCategory === "Admit Cards" || src.defaultCategory === "Results" ? "Registered Candidates" : "As per Official Notification");
        const rawAdvt = cellText(colIdx.advt).replace(/^–$|^-$/, "");
        const advtNo = rawAdvt && !/get details/i.test(rawAdvt) ? rawAdvt : "Official Notice";
        const lastDateRaw = cellText(colIdx.lastDate);

        const linkCell = colIdx.moreInfo >= 0 && colIdx.moreInfo < cells.length ? $(cells[colIdx.moreInfo]) : $(cells[cells.length - 1]);
        const detailHref =
          cleanText(linkCell.find("a").first().attr("href")) ||
          cleanText(jobTitleCell.find("a").first().attr("href"));

        if (!board || !jobTitle || !detailHref || !detailHref.startsWith("http")) return;

        const pDate = parseFlexibleDate(postDateRaw) || {
          ddmmyyyy: formatDateDDMMYYYY(new Date()),
          iso: formatDateISO(new Date())
        };
        const lDate = parseFlexibleDate(lastDateRaw) || {
          ddmmyyyy: formatDateDDMMYYYY(new Date(Date.now() + 21 * 86400000)),
          iso: formatDateISO(new Date(Date.now() + 21 * 86400000))
        };

        const cleanTitle = jobTitle.replace(/\s+/g, " ").slice(0, 140);
        const category = inferCategory(cleanTitle, qual, src.defaultCategory);
        const fullDisplayTitle = cleanTitle.toLowerCase().includes(board.toLowerCase()) ? cleanTitle : `${board} ${cleanTitle}`;
        const slug = slugify(`${src.state === "All India" ? "" : src.state + "-"}${fullDisplayTitle}`);

        candidates.push({
          id: makeUniqueId(slug),
          slug,
          postDate: pDate.ddmmyyyy,
          postDateISO: pDate.iso,
          updatedDate: pDate.ddmmyyyy,
          recruitmentBoard: board,
          shortBoard: board,
          title: fullDisplayTitle.slice(0, 140),
          postName: postName.slice(0, 120),
          totalVacancies: rawVacancies,
          category,
          state: src.state,
          qualification: qual,
          qualificationTags: inferQualTags(qual, fullDisplayTitle),
          lastDate: lastDateRaw ? lDate.ddmmyyyy : (category === "Admit Cards" || category === "Results" ? pDate.ddmmyyyy : lDate.ddmmyyyy),
          lastDateISO: lastDateRaw ? lDate.iso : (category === "Admit Cards" || category === "Results" ? pDate.iso : lDate.iso),
          advtNo,
          trending: false,
          isNew: true,
          tickerColor: category === "Admit Cards" ? "amber" : category === "Results" ? "green" : src.state === "Telangana" || src.state === "Andhra Pradesh" ? "red" : "blue",
          summary: `${board} has released ${fullDisplayTitle} (${rawVacancies}) for ${src.state}. Eligibility: ${qual}. Verify important dates, fee, and direct official links below.`,
          importantDates: {
            notificationDate: pDate.ddmmyyyy,
            applyStartDate: pDate.ddmmyyyy,
            lastDate: lDate.ddmmyyyy,
            feeLastDate: lDate.ddmmyyyy,
            examDate: "To Be Announced"
          },
          applicationFee: {
            generalObc: "Check Official Notification",
            scStPwd: "As per Govt Rules",
            female: "Check Official Notification",
            paymentMode: "Online / Official Portal"
          },
          ageLimit: {
            minAge: "18 Years",
            maxAge: "As per Official Notification",
            ageAsOn: lDate.ddmmyyyy,
            relaxationNote: "Age relaxation applicable for SC/ST/OBC/PwBD as per Govt norms."
          },
          vacancyDetails: [
            {
              postName: postName.slice(0, 90),
              totalPosts: rawVacancies,
              payScale: "As per Official Pay Matrix",
              eligibility: qual
            }
          ],
          importantLinks: {
            applyOnline: detailHref,
            officialNotificationPdf: detailHref,
            officialWebsite: "https://www.freejobalert.com/"
          },
          jobPostingMeta: {
            employmentType: "FULL_TIME",
            baseSalaryMin: 21700,
            baseSalaryMax: 69100,
            jobLocation: src.state
          },
          source: "FreeJobAlert",
          sourceUrl: detailHref
        });
      });
    });

    console.log(`[OK] FJA [${src.state} / ${src.defaultCategory}]: ${candidates.length} job(s)`);
  } catch (err) {
    const code = (err.response && err.response.status) || err.code || err.message;
    console.warn(`[WARN] FJA skipped ${src.url} (${code})`);
  }
  return candidates;
}

async function scrapeIndGovtList(src) {
  const candidates = [];
  try {
    const res = await fetchWithRetry(src.url, 1);
    const $ = cheerio.load(res.data);

    $("table tr").each((_, tr) => {
      if (candidates.length >= src.limit) return;
      const cells = $("td", tr);
      if (cells.length < 3) return;
      const titleAnchor = $("a", cells[0]).first();
      const rawTitle = cleanText(titleAnchor.text() || $(cells[0]).text())
        .replace(/^NEW\s+/i, "")
        .trim();
      const href = cleanText(titleAnchor.attr("href") || $("a", tr).last().attr("href"));
      const postsCell = cleanText($(cells[1]).text());
      const lastDateRaw = cleanText($(cells[cells.length >= 4 ? 2 : 1]).text());
      if (!rawTitle || !href || rawTitle.length < 12) return;

      const resolvedUrl = href.startsWith("http") ? href : `https://telangana.indgovtjobs.net${href.startsWith("/") ? "" : "/"}${href}`;
      const pDate = {
        ddmmyyyy: formatDateDDMMYYYY(new Date()),
        iso: formatDateISO(new Date())
      };
      const lDate = parseFlexibleDate(lastDateRaw) || {
        ddmmyyyy: formatDateDDMMYYYY(new Date(Date.now() + 21 * 86400000)),
        iso: formatDateISO(new Date(Date.now() + 21 * 86400000))
      };

      const boardGuess = rawTitle.split(/Recruitment|Vacancy|Jobs|Guest Faculty/i)[0].trim() || "Telangana Govt";
      const slug = slugify(`ts-${rawTitle}`);
      const vacMatch = rawTitle.match(/(\d[\d,]*)\s*(posts?|vacanc)/i);
      const vacancies = /\d/.test(postsCell) ? `${postsCell} Posts` : vacMatch ? `${vacMatch[1]} Posts` : "Various Posts";

      candidates.push({
        id: makeUniqueId(slug),
        slug,
        postDate: pDate.ddmmyyyy,
        postDateISO: pDate.iso,
        updatedDate: pDate.ddmmyyyy,
        recruitmentBoard: boardGuess,
        shortBoard: boardGuess,
        title: rawTitle.slice(0, 140),
        postName: rawTitle.slice(0, 110),
        totalVacancies: vacancies,
        category: "State Govt (TS / AP)",
        state: "Telangana",
        qualification: "Check Notification",
        qualificationTags: inferQualTags("", rawTitle),
        lastDate: lDate.ddmmyyyy,
        lastDateISO: lDate.iso,
        advtNo: "Official Notice",
        trending: true,
        isNew: true,
        tickerColor: "red",
        summary: `Telangana recruitment update: ${rawTitle} (${vacancies}). Last date: ${lDate.ddmmyyyy}. Check dates, fee, eligibility, and official notification PDF below.`,
        importantDates: {
          notificationDate: pDate.ddmmyyyy,
          applyStartDate: pDate.ddmmyyyy,
          lastDate: lDate.ddmmyyyy,
          feeLastDate: lDate.ddmmyyyy,
          examDate: "To Be Announced"
        },
        applicationFee: {
          generalObc: "Check Official Notification",
          scStPwd: "As per Govt Rules",
          female: "Check Official Notification",
          paymentMode: "Online / Official Portal"
        },
        ageLimit: {
          minAge: "18 Years",
          maxAge: "As per Official Rules",
          ageAsOn: lDate.ddmmyyyy,
          relaxationNote: "Age relaxation applicable for SC/ST/BC/PwBD as per Telangana Govt norms."
        },
        vacancyDetails: [
          {
            postName: rawTitle.slice(0, 90),
            totalPosts: vacancies,
            payScale: "As per Official Pay Matrix",
            eligibility: "See Official Notification"
          }
        ],
        importantLinks: {
          applyOnline: resolvedUrl,
          officialNotificationPdf: resolvedUrl,
          officialWebsite: "https://telangana.indgovtjobs.net/"
        },
        jobPostingMeta: {
          employmentType: "FULL_TIME",
          baseSalaryMin: 21700,
          baseSalaryMax: 69100,
          jobLocation: "Telangana"
        },
        source: "Telangana IndGovtJobs",
        sourceUrl: resolvedUrl
      });
    });
    console.log(`[OK] IndGovtJobs [Telangana]: ${candidates.length} job(s)`);
  } catch (err) {
    console.warn(`[WARN] IndGovtJobs skipped (${err.code || err.message})`);
  }
  return candidates;
}

async function mapWithConcurrency(items, concurrency, fn) {
  const out = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const i = idx++;
      out[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return out;
}

function writeSeoFiles(jobs) {
  const publicDir = path.dirname(SITEMAP_PATH);
  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });

  const today = formatDateISO(new Date());
  const staticUrls = [
    { loc: `${SITE_URL}/`, freq: "daily", prio: "1.0" },
    { loc: `${SITE_URL}/states`, freq: "daily", prio: "0.95" },
    { loc: `${SITE_URL}/about`, freq: "monthly", prio: "0.5" },
    { loc: `${SITE_URL}/contact`, freq: "monthly", prio: "0.5" },
    { loc: `${SITE_URL}/privacy`, freq: "yearly", prio: "0.4" },
    ...STATE_SLUGS_FOR_SITEMAP.map((slug) => ({
      loc: `${SITE_URL}/states/${slug}`,
      freq: "daily",
      prio: "0.9"
    }))
  ];

  const urls = [
    ...staticUrls.map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.freq}</changefreq>\n    <priority>${u.prio}</priority>\n  </url>`
    ),
    ...jobs.map(
      (j) =>
        `  <url>\n    <loc>${SITE_URL}/jobs/${j.slug}</loc>\n    <lastmod>${j.postDateISO || today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.85</priority>\n  </url>`
    )
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
  fs.writeFileSync(SITEMAP_PATH, sitemap, "utf-8");

  const robots = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
  fs.writeFileSync(ROBOTS_PATH, robots, "utf-8");
}

function isMalformedOrUnenriched(job) {
  if (DEMO_PLACEHOLDER_RE.test(`${job.title || ""} ${job.recruitmentBoard || ""} ${job.summary || ""}`)) return true;
  if (!job.sourceUrl) return false; // Preserve hand-curated seed items
  if (job.advtNo === "Get Details") return true;
  if (/^\d{2}-\d{2}-20\d{2}$/.test(cleanText(job.qualification))) return true;
  if (job.importantLinks && job.importantLinks.applyOnline === job.sourceUrl) return true;
  return false;
}

async function main() {
  let existing = [];
  if (fs.existsSync(DATA_PATH)) {
    const raw = JSON.parse(fs.readFileSync(DATA_PATH, "utf-8"));
    existing = raw.filter((j) => {
      if (j.source === "IBPS Recruitment Notices" && j.advtNo === "ADVT/2026/OFFICIAL") return false;
      return !isMalformedOrUnenriched(j);
    });
    console.log(`Loaded ${existing.length} clean existing alert(s) (purged ${raw.length - existing.length} malformed/unenriched).`);
  }

  // Stage 1: Fetch all listing tables across All-India + State portals
  const fjaLists = await mapWithConcurrency(FREEJOBALERT_SOURCES, 4, scrapeFreeJobAlertList);
  const tsLists = await Promise.all(INDGOVT_SOURCES.map(scrapeIndGovtList));
  const rawIncoming = [...tsLists.flat(), ...fjaLists.flat()];

  // Deduplicate incoming before Stage 2
  const existingSlugs = new Set(existing.map((j) => j.slug));
  const existingTitles = new Set(existing.map((j) => j.title.toLowerCase().trim()));
  const toEnrich = [];
  const batchSeenSlugs = new Set();

  for (const job of rawIncoming) {
    const titleKey = job.title.toLowerCase().trim();
    if (!existingSlugs.has(job.slug) && !existingTitles.has(titleKey) && !batchSeenSlugs.has(job.slug)) {
      batchSeenSlugs.add(job.slug);
      toEnrich.push(job);
    }
  }

  console.log(`\nStage 2: Deep-scraping ${toEnrich.length} detail screen(s)...`);
  const enriched = await mapWithConcurrency(toEnrich, 3, enrichFromDetailPage);

  const officialLinkEnriched = enriched.filter(
    (j) =>
      j.importantLinks &&
      j.importantLinks.applyOnline &&
      !isNonOfficialUrl(j.importantLinks.applyOnline)
  ).length;

  const merged = [...enriched, ...existing].map((j) => ({
    ...j,
    id: makeUniqueId(j.slug)
  }));

  merged.sort((a, b) => (b.postDateISO || "").localeCompare(a.postDateISO || ""));
  const trimmed = merged.slice(0, 450);

  fs.writeFileSync(DATA_PATH, JSON.stringify(trimmed, null, 2) + "\n", "utf-8");
  const publicFeedPath = path.resolve(__dirname, "../public/jobs-feed.json");
  fs.writeFileSync(publicFeedPath, JSON.stringify(trimmed) + "\n", "utf-8");
  writeSeoFiles(trimmed);

  const statesCovered = new Set(trimmed.map((j) => j.state)).size;
  console.log(
    `\nDone. Deep-enriched ${enriched.length} alert(s) (${officialLinkEnriched} with extracted official portal/PDF links). Total alerts: ${trimmed.length} across ${statesCovered} states/regions.`
  );
}

main().catch((err) => {
  console.error("Scraper fatal error:", err);
  process.exit(1);
});
