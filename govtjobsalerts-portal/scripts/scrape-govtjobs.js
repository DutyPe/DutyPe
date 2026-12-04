/**
 * DutyPe GovtJobAlerts Deep Scraper (govtjobsalerts-portal/scripts/scrape-govtjobs.js)
 * Modeled after jobalertonline.com: scrapes live WP REST API posts & full HTML tables
 * across New Updates, Upcoming, State Job News, Central Job News, Admit Card & Result.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const axios = require("axios");
const cheerio = require("cheerio");

const DATA_PATH = path.resolve(__dirname, "../data/govt-jobs.json");
const SITEMAP_PATH = path.resolve(__dirname, "../public/sitemap.xml");
const ROBOTS_PATH = path.resolve(__dirname, "../public/robots.txt");
const JOBS_PORTAL_DATA = path.resolve(__dirname, "../../jobs-portal/data/jobs.json");
const SITE_URL = "https://govtjobsalerts.dutype.in";

const http = axios.create({
  timeout: 20000,
  headers: {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36",
    Accept: "application/json, text/html;q=0.9,*/*;q=0.8"
  }
});

function cleanText(str) {
  return String(str || "")
    .replace(/&#0?38;|&amp;/g, "&")
    .replace(/&#8211;|&ndash;/g, "–")
    .replace(/&#8217;|&rsquo;/g, "'")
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

function isPromoOrAggregator(href) {
  const u = (href || "").toLowerCase();
  return (
    !u ||
    u === "#" ||
    u.startsWith("javascript:") ||
    u.includes("rozgarnews.com") ||
    u.includes("whatsapp.com") ||
    u.includes("t.me/") ||
    u.includes("telegram") ||
    u.includes("play.google.com") ||
    u.includes("instagram.com") ||
    u.includes("facebook.com") ||
    u.includes("youtube.com") ||
    u.includes("jobalertonline.com") ||
    u.includes("freejobalert.com") ||
    u.includes("indgovtjobs.net")
  );
}

const DEMO_PLACEHOLDER_RE = /\b(demo|test post|sample|lorem|final demo|dummy)\b/i;

function mapJaoBox(catNames, title) {
  const joined = `${(catNames || []).join(" ")} ${title}`.toLowerCase();
  if (/result|merit list|score card|cut off|cutoff/.test(joined)) return "Result";
  if (/admit card|hall ticket|call letter|intimation/.test(joined)) return "Admit Card";
  if (/upcoming/.test(joined)) return "Upcoming";
  if (/central job|upsc|ssc|rrb|rrc|ibps|sbi|coast guard|crpf|drdo|isro|army|navy|air force|aiims/.test(joined)) {
    return "Central Job News";
  }
  if (/state job|psc|jkssb|psssb|upsssc|tspsc|appsc|rpsc|hssc|mpesb|bpsc|kpsc/.test(joined)) {
    return "State Job News";
  }
  return "New Updates";
}

function parseJaoPost(post) {
  const rawTitle = stripTags(post.title && post.title.rendered);
  const isPinned = rawTitle.includes("📌");
  const title = cleanText(rawTitle.replace(/📌/g, ""));
  const wpCats = ((post._embedded && post._embedded["wp:term"] && post._embedded["wp:term"][0]) || []).map((c) => c.name);
  const section = mapJaoBox(wpCats, title);

  const $ = cheerio.load(post.content && post.content.rendered ? post.content.rendered : "");

  const overview = {};
  const dates = [];
  const fee = [];
  const vacanciesTable = [];
  const links = [];

  $("table").each((_, table) => {
    const rows = [];
    $("tr", table).each((__, tr) => {
      const cells = [];
      $("th, td", tr).each((___, c) => cells.push(cleanText($(c).text())));
      if (cells.length >= 1) rows.push(cells);
    });
    if (rows.length === 0) return;

    const firstRowText = rows[0].join(" | ").toLowerCase();

    // Important Links table
    if (rows.some((r) => $("a", table).length > 0 && /click here|download|apply|official|notification|merit|result|admit/i.test(r.join(" ")))) {
      $("tr", table).each((__, tr) => {
        const label = cleanText($("th, td", tr).first().text());
        $("a", tr).each((___, a) => {
          const href = cleanText($(a).attr("href"));
          if (href && href.startsWith("http") && !isPromoOrAggregator(href)) {
            links.push({ label: label || cleanText($(a).text()) || "Official Link", url: href });
          }
        });
      });
      if ($("a", table).length > 0) return;
    }

    // Overview 2-col KV table
    if (rows.every((r) => r.length === 2) && rows.some((r) => /organization|post name|total vacanc|job location|application mode|salary/i.test(r[0]))) {
      for (const [k, v] of rows) {
        if (k && v) overview[k] = v;
      }
      return;
    }

    // Dates table
    if (firstRowText.includes("event") || (rows.every((r) => r.length === 2) && rows.some((r) => /date|notification|last date|exam|merit list/i.test(r[0])))) {
      for (const r of rows) {
        if (r.length >= 2 && !/^event$/i.test(r[0]) && !/(rozgarnews|instagram|telegram|whatsapp|follow\s+|join\s+now)/i.test(r.join(" "))) {
          dates.push({ event: r[0], date: r[1] });
        }
      }
      return;
    }

    // Fee table
    if (firstRowText.includes("fee") || rows.some((r) => /general|obc|sc\s*\/\s*st|ews|female/i.test(r[0]))) {
      for (const r of rows) {
        if (r.length >= 2 && !/^category$/i.test(r[0]) && !/(rozgarnews|instagram|telegram|whatsapp|follow\s+|join\s+now)/i.test(r.join(" "))) {
          fee.push({ category: r[0], amount: r[1] });
        }
      }
      return;
    }

    // Multi-column Vacancy / Eligibility table (keep compact max 25 rows)
    if (rows.length >= 2 && rows[0].length >= 2) {
      vacanciesTable.push({
        headers: rows[0],
        rows: rows.slice(1, 25)
      });
    }
  });

  // Fallback external links from article body
  $("a").each((_, a) => {
    const href = cleanText($(a).attr("href"));
    const label = cleanText($(a).text());
    if (!href || !href.startsWith("http") || isPromoOrAggregator(href)) return;
    if (!links.some((l) => l.url === href)) {
      links.push({ label: label && !/click here/i.test(label) ? label : "Official Notification / Portal", url: href });
    }
  });

  const org = overview["Organization"] || overview["Recruitment Board"] || title.split(/\s+\d+|Recruitment|Vacancy|Online|Admit|Result/i)[0].trim() || "Govt Recruitment Board";
  const vacancies = overview["Total Vacancies"] || (title.match(/(\d[\d,]*)\s*(?:Post|Vacanc|GDS|Seat)/i)?.[1] ? `${title.match(/(\d[\d,]*)/)[1]} Posts` : "Check Notification");
  const location = overview["Job Location"] || "All India";
  const lastDateRow = dates.find((d) => /last date|closing/i.test(d.event));
  const lastDate = lastDateRow ? lastDateRow.date : "Check Notification";
  const postDateISO = (post.date || "2026-11-29").slice(0, 10);
  const slug = cleanText(post.slug) || slugify(title);

  const summary = stripTags(post.excerpt && post.excerpt.rendered) || `${org} released ${title} (${vacancies}, Location: ${location}). Check important dates, vacancy breakdown, and direct official links.`;

  return {
    id: makeUniqueId(slug),
    slug,
    title,
    isPinned,
    section,
    tags: wpCats.filter((c) => !/^box\d+$/i.test(c)).slice(0, 4),
    organization: org,
    postName: overview["Post Name"] || title,
    totalVacancies: vacancies,
    location,
    applicationMode: overview["Application Mode"] || "Online",
    qualification: overview["Qualification"] || overview["Eligibility"] || "Check Notification",
    postDate: formatDateDDMMYYYY(postDateISO),
    postDateISO,
    lastDate,
    overview,
    importantDates: dates,
    applicationFee: fee,
    vacancyTables: vacanciesTable.slice(0, 3),
    importantLinks: links.slice(0, 8),
    summary,
    sourceUrl: post.link
  };
}

function writeSeoFiles(items) {
  const pubDir = path.dirname(SITEMAP_PATH);
  if (!fs.existsSync(pubDir)) fs.mkdirSync(pubDir, { recursive: true });
  const today = new Date().toISOString().slice(0, 10);

  const staticPaths = [
    { loc: `${SITE_URL}/`, prio: "1.0", freq: "daily" },
    { loc: `${SITE_URL}/tools/age-calculator`, prio: "0.8", freq: "monthly" },
    { loc: `${SITE_URL}/tools/marks-calculator`, prio: "0.8", freq: "monthly" },
    { loc: `${SITE_URL}/tools/image-compressor`, prio: "0.8", freq: "monthly" }
  ];

  const urls = [
    ...staticPaths.map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.freq}</changefreq>\n    <priority>${u.prio}</priority>\n  </url>`),
    ...items.map((j) => `  <url>\n    <loc>${SITE_URL}/jobs/${j.slug}</loc>\n    <lastmod>${j.postDateISO || today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.85</priority>\n  </url>`)
  ];

  fs.writeFileSync(SITEMAP_PATH, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`, "utf-8");
  fs.writeFileSync(ROBOTS_PATH, `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`, "utf-8");
}

async function main() {
  const allPosts = [];
  for (let page = 1; page <= 2; page++) {
    try {
      const res = await http.get(`https://jobalertonline.com/wp-json/wp/v2/posts?per_page=100&page=${page}&_embed`);
      allPosts.push(...res.data);
      console.log(`[OK] jobalertonline page ${page}: ${res.data.length} posts`);
      if (res.data.length < 100) break;
    } catch (err) {
      console.warn(`[WARN] jobalertonline page ${page}: ${err.response?.status || err.message}`);
      break;
    }
  }

  const mapped = allPosts
    .map(parseJaoPost)
    .filter((item) => !DEMO_PLACEHOLDER_RE.test(`${item.title} ${item.organization} ${item.summary}`));

  // Enrich extra State/Central/Admit/Result entries from jobs-portal verified dataset so every box is rich
  const seenSlugs = new Set(mapped.map((m) => m.slug));
  if (fs.existsSync(JOBS_PORTAL_DATA)) {
    const coreJobs = JSON.parse(fs.readFileSync(JOBS_PORTAL_DATA, "utf-8"));
    for (const j of coreJobs.slice(0, 120)) {
      if (seenSlugs.has(j.slug)) continue;
      seenSlugs.add(j.slug);
      const sec =
        j.category === "Results"
          ? "Result"
          : j.category === "Admit Cards"
            ? "Admit Card"
            : j.state && j.state !== "All India"
              ? "State Job News"
              : "Central Job News";

      const links = [];
      if (j.importantLinks?.applyOnline) links.push({ label: "Apply Online", url: j.importantLinks.applyOnline });
      if (j.importantLinks?.officialNotificationPdf) links.push({ label: "Official Notification PDF", url: j.importantLinks.officialNotificationPdf });
      if (j.importantLinks?.officialWebsite) links.push({ label: "Official Website", url: j.importantLinks.officialWebsite });

      mapped.push({
        id: makeUniqueId(j.slug),
        slug: j.slug,
        title: j.title,
        isPinned: Boolean(j.trending),
        section: sec,
        tags: [j.category, j.state].filter(Boolean),
        organization: j.recruitmentBoard,
        postName: j.postName,
        totalVacancies: j.totalVacancies,
        location: j.state,
        applicationMode: "Online",
        qualification: j.qualification,
        postDate: j.postDate,
        postDateISO: j.postDateISO,
        lastDate: j.lastDate,
        overview: {
          Organization: j.recruitmentBoard,
          "Post Name": j.postName,
          "Total Vacancies": j.totalVacancies,
          "Job Location": j.state,
          Qualification: j.qualification
        },
        importantDates: [
          { event: "Notification Date", date: j.importantDates?.notificationDate || j.postDate },
          { event: "Apply Start Date", date: j.importantDates?.applyStartDate || j.postDate },
          { event: "Last Date to Apply", date: j.lastDate }
        ],
        applicationFee: [
          { category: "General / OBC / EWS", amount: j.applicationFee?.generalObc || "Check Notification" },
          { category: "SC / ST / PwBD", amount: j.applicationFee?.scStPwd || "As per Rules" }
        ],
        vacancyTables: [
          {
            headers: ["Post Name", "Total Posts", "Pay Scale", "Eligibility"],
            rows: (j.vacancyDetails || []).map((v) => [v.postName, v.totalPosts, v.payScale, v.eligibility])
          }
        ],
        importantLinks: links,
        summary: j.summary,
        sourceUrl: j.sourceUrl || ""
      });
    }
  }

  mapped.sort((a, b) => (b.postDateISO || "").localeCompare(a.postDateISO || ""));
  const trimmed = mapped.slice(0, 260);
  fs.writeFileSync(DATA_PATH, JSON.stringify(trimmed, null, 2) + "\n", "utf-8");
  writeSeoFiles(trimmed);

  const counts = {};
  for (const x of trimmed) counts[x.section] = (counts[x.section] || 0) + 1;
  console.log(`\nDone! Saved ${trimmed.length} GovtJobAlerts items. Distribution:`, counts);
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
