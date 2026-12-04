/**
 * DutyPe Direct-HR JobAlerts Deep Scraper (jobalerts-portal/scripts/scrape-alertjob.js)
 * Modeled after alertjob.in ("Rozgaar Ab Direct HR Ke Through"):
 * Scrapes live Factory, ITI, Diploma, 10th/12th, Warehouse & On-Roll Direct HR openings
 * including Company Name, City, Salary pills, Experience, Benefits, Interview Venue & HR Phone.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const axios = require("axios");
const cheerio = require("cheerio");

const DATA_PATH = path.resolve(__dirname, "../data/alert-jobs.json");
const SITEMAP_PATH = path.resolve(__dirname, "../public/sitemap.xml");
const ROBOTS_PATH = path.resolve(__dirname, "../public/robots.txt");
const SITE_URL = "https://jobalerts.dutype.in";

const http = axios.create({
  timeout: 18000,
  headers: {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36",
    Accept: "application/json, text/html;q=0.9,*/*;q=0.8"
  }
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function cleanText(str) {
  return String(str || "")
    .replace(/&#0?38;|&amp;/g, "&")
    .replace(/&#8211;|&ndash;/g, "–")
    .replace(/&#8217;|&rsquo;/g, "'")
    .replace(/&#8377;/g, "₹")
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(html) {
  const $ = cheerio.load(`<div>${html || ""}</div>`);
  return cleanText($("div").text());
}

function slugify(str) {
  return cleanText(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 78);
}

function makeUniqueId(slug) {
  return `${slug.slice(0, 26)}-${crypto.createHash("sha1").update(slug).digest("hex").slice(0, 8)}`;
}

function formatDateDDMMYYYY(iso) {
  const m = String(iso || "").match(/(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return "29-11-2026";
  return `${m[3]}-${m[2]}-${m[1]}`;
}

function inferStateFromLocation(loc, cats) {
  const hay = `${loc} ${(cats || []).join(" ")}`.toLowerCase();
  if (/sanand|ahmedabad|gujarat|halol|vadodara|surat|vapi|bharuch|kutch|rajkot|gandhinagar/.test(hay)) return "Gujarat";
  if (/noida|lucknow|kanpur|uttar pradesh|up job|greater noida|ghaziabad|agra/.test(hay)) return "Uttar Pradesh";
  if (/pune|mumbai|chakan|aurangabad|nagpur|maharashtra|thane/.test(hay)) return "Maharashtra";
  if (/bawal|manesar|gurgaon|gurugram|faridabad|haryana|rohtak|sonipat/.test(hay)) return "Haryana";
  if (/bhiwadi|neemrana|jaipur|rajasthan|alwar|udaipur/.test(hay)) return "Rajasthan";
  if (/delhi|ncr/.test(hay)) return "Delhi NCR";
  if (/bangalore|bengaluru|hosur|karnataka/.test(hay)) return "Karnataka";
  if (/hyderabad|telangana|khammam|medchal/.test(hay)) return "Telangana";
  if (/chennai|tamil nadu|coimbatore|sriperumbudur/.test(hay)) return "Tamil Nadu";
  if (/odisha|bhubaneswar/.test(hay)) return "Odisha";
  return "All India";
}

function extractPhone($article, bodyText) {
  const telHref = $article("a[href^='tel:']").first().attr("href");
  if (telHref) {
    const digits = telHref.replace(/\D/g, "").slice(-10);
    if (/^[6-9]\d{9}$/.test(digits)) return digits;
  }
  const match = bodyText.match(/(?:\+91[\s-]?)?([6-9]\d{9})\b/);
  return match ? match[1] : "";
}

function extractSalaryPill(text) {
  // Prefer In-Hand or CTC range like "₹17,500" or "₹15,000 - ₹23,000"
  const rangeMatch = text.match(/₹\s?([\d,]{4,6})\s*(?:to|-|–)\s*₹?\s?([\d,]{4,6})/i);
  if (rangeMatch) return `₹${rangeMatch[1]} – ₹${rangeMatch[2]}`;
  const allAmounts = [...text.matchAll(/₹\s?([\d,]{4,6})/g)].map((m) => Number(m[1].replace(/,/g, ""))).filter((n) => n >= 7000 && n <= 150000);
  if (allAmounts.length >= 2) {
    const min = Math.min(...allAmounts);
    const max = Math.max(...allAmounts);
    return min === max ? `₹${min.toLocaleString("en-IN")}/mo` : `₹${min.toLocaleString("en-IN")} – ₹${max.toLocaleString("en-IN")}`;
  }
  if (allAmounts.length === 1) return `₹${allAmounts[0].toLocaleString("en-IN")}/mo`;
  return "₹15,000 – ₹22,000/mo";
}

function extractExperiencePill(text, cats) {
  const joined = `${text} ${(cats || []).join(" ")}`;
  if (/fresher.*experience|freshers?\s*(?:&|and|\/|,)\s*experienced/i.test(joined)) return "Fresher / Experienced";
  const yrMatch = joined.match(/(\d+\s*[–-]\s*\d+\s*Years?)/i);
  if (/fresher/i.test(joined) && yrMatch) return `Fresher, ${yrMatch[1]}`;
  if (/fresher/i.test(joined)) return "Fresher Eligible";
  if (yrMatch) return yrMatch[1];
  return "Fresher / Experienced";
}

function parseAlertJobPost(post, fallbackHtml) {
  const title = stripTags(post.title && post.title.rendered);
  const wpCats = ((post._embedded && post._embedded["wp:term"] && post._embedded["wp:term"][0]) || [])
    .map((c) => cleanText(c.name))
    .filter((c) => c && !/alert job official|uncategorized/i.test(c));

  const html = post.content && post.content.rendered && post.content.rendered.length > 200 ? post.content.rendered : fallbackHtml || "";
  const $ = cheerio.load(html);
  const bodyText = cleanText($.text());

  const details = {};
  $("table tr").each((_, tr) => {
    const cols = $("th, td", tr).map((__, c) => cleanText($(c).text())).get();
    if (cols.length >= 2 && cols[0] && cols[1]) {
      details[cols[0]] = cols[1];
    }
  });

  const sections = {};
  $(".aj-t2-col, div, section").each((_, el) => {
    const h = cleanText($(el).children("h2, h3, h4").first().text());
    if (!h) return;
    const listItems = $(el)
      .find("li")
      .map((__, li) => cleanText($(li).text()))
      .get()
      .filter(Boolean);
    const paraText = cleanText($(el).find("p").text());
    const cleanKey = h.replace(/^[^\w\s]+/, "").trim();
    if (cleanKey && (listItems.length || paraText)) {
      sections[cleanKey] = listItems.length ? listItems : [paraText];
    }
  });

  // Also grab full fallback HTML sections if WP API omitted `.aj-t2-col`
  let hrPhone = extractPhone($, bodyText);
  let fallbackDetailsText = {};
  if (fallbackHtml) {
    const $f = cheerio.load(fallbackHtml);
    const fullArticleText = cleanText($f("article").first().text() || $f.text());
    if (!hrPhone) hrPhone = extractPhone($f, fullArticleText);
    $f(".aj-t2-col").each((_, col) => {
      const h = cleanText($f(col).find("h3, h4").first().text()).replace(/^[^\w\s]+/, "").trim();
      const items = $f(col).find("li, p").map((__, el) => cleanText($f(el).text())).get().filter(Boolean);
      if (h && items.length) fallbackDetailsText[h] = Array.from(new Set(items)).slice(0, 12);
    });
  }

  const mergedSections = { ...sections, ...fallbackDetailsText };
  const companyName = details["Company Name"] || title.split(/\s*[–\-|]\s*/)[0].trim() || "Verified Factory Partner";
  const postName = details["Post Name"] || title.split(/\s*[–\-|]\s*/).slice(1).join(" · ") || title;
  const location = details["Job Location"] || "Pan India / Industrial Belt";
  const totalVacancies = details["Total Vacancies"] || "Multiple Openings";
  const employmentType = details["Employment Type"] || "On-Roll / Contract / Apprentice";
  const workType = details["Work Type"] || "Manufacturing / Plant Operations";
  const department = (details["Department"] || "Production, Quality, Dispatch").replace(/\s*\/\s*$/, "");
  const whoCanApply = details["Who can apply?"] || "Male & Female (Age 18–40 Years)";

  const salaryPill = extractSalaryPill(`${bodyText} ${JSON.stringify(mergedSections)}`);
  const experiencePill = extractExperiencePill(bodyText, wpCats);
  const state = inferStateFromLocation(location, wpCats);
  const postDateISO = (post.date || "2026-11-29").slice(0, 10);
  const slug = cleanText(post.slug) || slugify(`${companyName}-${postName}`);

  return {
    id: makeUniqueId(slug),
    slug,
    title,
    companyName,
    workType,
    department,
    postName,
    location,
    state,
    totalVacancies,
    employmentType,
    whoCanApply,
    salaryPill,
    experiencePill,
    isUrgent: true,
    isVerified: true,
    hrPhone: hrPhone || "",
    categories: wpCats.slice(0, 8),
    postDate: formatDateDDMMYYYY(postDateISO),
    postDateISO,
    qualificationItems: mergedSections["Qualification"] || wpCats.filter((c) => /10th|12th|8th|iti|diploma|graduation|b\.tech/i.test(c)),
    salaryAndDuty: mergedSections["Salary & Duty"] || [salaryPill, "8 Hours / 12 Hours Shift Available", "Weekly Off + PF / ESIC"],
    benefits: mergedSections["Company Benefits"] || ["PF / ESIC", "Canteen Facility", "Transport / Bus Facility", "Safety Shoes & Uniform"],
    documentsRequired: mergedSections["Documents Required"] || ["Aadhaar Card", "PAN Card", "Education Marksheet (10th/12th/ITI/Diploma)", "Bank Passbook Copy", "Passport Size Photos"],
    selectionProcess: mergedSections["Selection Process"] || ["Basic Interview", "Document Verification", "Direct Company Gate / Campus Joining"],
    interviewDetails: mergedSections["Interview Details"] || [`Location: ${location}`, "Free Direct HR Recruitment — No Application Fees"],
    sourceUrl: post.link
  };
}

function writeSeoFiles(items) {
  const pubDir = path.dirname(SITEMAP_PATH);
  if (!fs.existsSync(pubDir)) fs.mkdirSync(pubDir, { recursive: true });
  const today = new Date().toISOString().slice(0, 10);

  const urls = [
    `  <url>\n    <loc>${SITE_URL}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n  </url>`,
    ...items.map((j) => `  <url>\n    <loc>${SITE_URL}/jobs/${j.slug}</loc>\n    <lastmod>${j.postDateISO || today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.85</priority>\n  </url>`)
  ];

  fs.writeFileSync(SITEMAP_PATH, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`, "utf-8");
  fs.writeFileSync(ROBOTS_PATH, `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`, "utf-8");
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

async function main() {
  const allPosts = [];
  for (let page = 1; page <= 2; page++) {
    try {
      const res = await http.get(`https://www.alertjob.in/wp-json/wp/v2/posts?per_page=100&page=${page}&_embed`);
      allPosts.push(...res.data);
      console.log(`[OK] alertjob.in page ${page}: ${res.data.length} posts`);
      if (res.data.length < 100) break;
    } catch (err) {
      console.warn(`[WARN] alertjob page ${page}: ${err.response?.status || err.message}`);
      break;
    }
  }

  console.log(`\nFetching full HR contact / detail cards for ${allPosts.length} jobs...`);
  const parsed = await mapWithConcurrency(allPosts, 4, async (post) => {
    let fallbackHtml = "";
    try {
      await sleep(60);
      const r = await http.get(post.link);
      fallbackHtml = r.data;
    } catch {
      // keep WP REST content
    }
    return parseAlertJobPost(post, fallbackHtml);
  });

  // Deduplicate by slug and reject test/demo placeholders
  const badRe = /\b(demo|test post|sample|lorem|final demo|dummy)\b/i;
  const seen = new Set();
  const clean = [];
  for (const j of parsed) {
    if (badRe.test(`${j.title} ${j.companyName} ${j.postName}`)) continue;
    if (!seen.has(j.slug)) {
      seen.add(j.slug);
      clean.push(j);
    }
  }

  clean.sort((a, b) => (b.postDateISO || "").localeCompare(a.postDateISO || ""));
  fs.writeFileSync(DATA_PATH, JSON.stringify(clean, null, 2) + "\n", "utf-8");
  writeSeoFiles(clean);

  const withHr = clean.filter((j) => Boolean(j.hrPhone)).length;
  console.log(`\nDone! Saved ${clean.length} direct-HR jobs (${withHr} with direct HR phone numbers).`);
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
