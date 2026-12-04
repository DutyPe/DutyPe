import jobsData from "@data/jobs.json";
import { JobAlert, JobCategory, JobFaqItem } from "@/types/job";
import { INDIAN_STATES, normalizeStateName } from "@/lib/states";

export const SITE_URL = "https://freejobsalert.dutype.in";

export const CATEGORIES: JobCategory[] = [
  "All India Govt Jobs",
  "State Govt (TS / AP)",
  "Bank Jobs",
  "Railway Jobs",
  "10th / 12th Pass",
  "Admit Cards",
  "Results",
];

export const CATEGORY_ANCHORS: Record<JobCategory, string> = {
  "All India Govt Jobs": "all-india-govt",
  "State Govt (TS / AP)": "state-govt-ts-ap",
  "Bank Jobs": "bank-jobs",
  "Railway Jobs": "railway-jobs",
  "10th / 12th Pass": "10th-12th-pass",
  "Admit Cards": "admit-cards",
  Results: "results",
};

export interface SeoHubConfig {
  slug: string;
  label: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  intro: string;
  keywords: string[];
  faqs: JobFaqItem[];
  match: (job: JobAlert) => boolean;
}

const jobSearchHaystack = (j: JobAlert) =>
  `${j.title} ${j.postName} ${j.recruitmentBoard} ${j.shortBoard} ${j.category} ${j.qualification} ${(j.qualificationTags || []).join(" ")} ${j.summary}`.toLowerCase();

export const CATEGORY_HUBS: SeoHubConfig[] = [
  {
    slug: "ssc",
    label: "SSC Free Job Alert",
    h1: "SSC Free Job Alert 2026 – CGL, CHSL, MTS, GD Constable & Selection Post",
    metaTitle: "SSC Free Job Alert 2026 – Latest Staff Selection Commission Notifications",
    metaDescription:
      "Get latest SSC Free Job Alert 2026 notifications: SSC CGL, CHSL, MTS, GD Constable, JE & CPO vacancies, exam dates, syllabus & direct Apply Online links.",
    intro:
      "Browse verified Staff Selection Commission (SSC) Free Job Alerts across India including CGL, CHSL, MTS, GD Constable, Junior Engineer, and Stenographer notifications with official PDFs and deadlines.",
    keywords: ["SSC Free Job Alert", "SSC CGL 2026", "SSC CHSL", "SSC MTS", "SSC GD Constable"],
    faqs: [
      {
        question: "How do I apply for SSC Free Job Alert 2026 notifications?",
        answer:
          "Open any active SSC notification below and click the direct Official Apply Online link to submit your OTR and application form on ssc.gov.in before the closing date.",
      },
      {
        question: "What qualifications are required for SSC exams?",
        answer:
          "SSC MTS and GD Constable accept 10th pass candidates, SSC CHSL requires 12th pass, and SSC CGL requires a Bachelor's degree from a recognized university.",
      },
    ],
    match: (j) => /\bssc\b|staff selection/.test(jobSearchHaystack(j)),
  },
  {
    slug: "railway",
    label: "Railway RRB Free Job Alert",
    h1: "Railway RRB Free Job Alert 2026 – NTPC, Group D, ALP, Technician & Apprentice",
    metaTitle: "Railway RRB Free Job Alert 2026 – Latest Indian Railways Vacancies",
    metaDescription:
      "Latest Railway RRB & RRC Free Job Alert 2026 notifications: NTPC, Group D, ALP, Technician, JE & Apprentice posts with qualification, fee & Apply Online links.",
    intro:
      "Explore active Indian Railways (RRB & RRC) Free Job Alerts covering NTPC, Group D, ALP, Technician, RPF Constable/SI, and Railway Apprentice openings across all zones.",
    keywords: ["Railway RRB Free Job Alert", "RRB NTPC 2026", "Railway Group D", "RRB ALP", "RRC Apprentice"],
    faqs: [
      {
        question: "Are Railway RRB notifications open for 10th pass and ITI candidates?",
        answer:
          "Yes. RRC Level-1 (Group D), Apprentice, and Technician posts regularly invite 10th pass and ITI/NCVT qualified candidates.",
      },
      {
        question: "Where can I check official Railway zone apply links?",
        answer:
          "Every Railway Free Job Alert card here links straight to the regional RRB/RRC official portal and official notification PDF.",
      },
    ],
    match: (j) =>
      j.category === "Railway Jobs" || /\brrb\b|\brrc\b|railway|rail\b|metro rail|\brpf\b/.test(jobSearchHaystack(j)),
  },
  {
    slug: "banking",
    label: "Bank Jobs Free Alert",
    h1: "Bank Jobs Free Alert 2026 – IBPS PO, Clerk, SBI, RBI & Cooperative Bank",
    metaTitle: "Bank Jobs Free Alert 2026 – IBPS, SBI, RBI & PSU Bank Recruitment",
    metaDescription:
      "Daily Bank Jobs Free Alert 2026: IBPS PO, Clerk, SO, RRB, SBI & Cooperative Bank vacancies with salary, eligibility, last dates & direct apply links.",
    intro:
      "Check active Public Sector, Regional Rural, SBI, RBI, and Cooperative Bank Free Job Alerts with exam schedules, fee details, and official online registration links.",
    keywords: ["Bank Jobs Free Alert", "IBPS PO 2026", "SBI Clerk", "RBI Jobs", "Bank Vacancy"],
    faqs: [
      {
        question: "What is the minimum qualification for Bank PO and Clerk jobs?",
        answer:
          "Most IBPS and SBI Officer/Clerk recruitments require graduation in any discipline along with basic computer literacy.",
      },
      {
        question: "Do Bank Free Job Alerts include Specialist Officer & Apprentice roles?",
        answer:
          "Yes, this hub lists PO, Clerk, SO, Apprentice, and Assistant Manager openings from nationalized and state cooperative banks.",
      },
    ],
    match: (j) =>
      j.category === "Bank Jobs" || /\bibps\b|\bsbi\b|\brbi\b|\bnabard\b|\bbank\b/.test(jobSearchHaystack(j)),
  },
  {
    slug: "defence",
    label: "Police & Defence Free Job Alert",
    h1: "Police & Defence Free Job Alert 2026 – Army, Navy, Air Force, CRPF & State Police",
    metaTitle: "Police & Defence Free Job Alert 2026 – Army, Navy, CAPF & State Police",
    metaDescription:
      "Latest Police & Defence Free Job Alert 2026: Indian Army Agniveer, Navy, Air Force, CRPF, BSF, CISF & State Police Constable/SI apply links.",
    intro:
      "Track active Indian Army, Navy, Air Force, Coast Guard, CAPF (CRPF, BSF, CISF, ITBP), and State Police Constable & Sub-Inspector notifications.",
    keywords: ["Police Free Job Alert", "Defence Free Job Alert", "Army Agniveer", "CRPF BSF", "Police Constable"],
    faqs: [
      {
        question: "Can 10th and 12th pass candidates apply for Police & Defence jobs?",
        answer:
          "Yes. Constable, Tradesman, and Agniveer GD/Tradesman entries accept 10th and 12th pass candidates meeting physical standards.",
      },
      {
        question: "Are physical test details included in Defence alerts?",
        answer:
          "Each notification page links directly to the official PDF containing PET/PST height, chest, and running requirements.",
      },
    ],
    match: (j) =>
      /police|constable|defence|army|navy|air force|agniveer|crpf|bsf|cisf|itbp|coast guard|nda|cds/.test(
        jobSearchHaystack(j)
      ),
  },
  {
    slug: "teaching",
    label: "Teaching & Faculty Free Job Alert",
    h1: "Teaching Free Job Alert 2026 – PGT, TGT, PRT, Lecturer & Assistant Professor",
    metaTitle: "Teaching Free Job Alert 2026 – Govt Teacher, KVS, NVS & University Jobs",
    metaDescription:
      "Latest Teaching Free Job Alert 2026: KVS, NVS, DSSSB, TET, Assistant Professor, Lecturer & School Teacher recruitment notifications with official links.",
    intro:
      "Find updated Teaching and Faculty Free Job Alerts across Central Universities, KVS, NVS, State Education Boards, and DIET/SCERT institutions.",
    keywords: ["Teaching Free Job Alert", "Govt Teacher Jobs", "Assistant Professor", "TGT PGT PRT"],
    faqs: [
      {
        question: "Which qualifications are needed for Govt Teacher Free Job Alerts?",
        answer:
          "PRT/TGT posts typically need D.El.Ed or B.Ed with CTET/State TET, while PGT and Assistant Professor posts require Master's degree / NET / Ph.D.",
      },
    ],
    match: (j) =>
      /teacher|teaching|faculty|professor|lecturer|tgt|pgt|prt|kvs|nvs|school|university|college/.test(
        jobSearchHaystack(j)
      ),
  },
  {
    slug: "psu",
    label: "PSU & Engineering Free Job Alert",
    h1: "PSU Free Job Alert 2026 – BHEL, ONGC, NTPC, SAIL, DRDO & ISRO Jobs",
    metaTitle: "PSU Free Job Alert 2026 – Maharatna & Navratna Govt Company Recruitment",
    metaDescription:
      "Latest PSU Free Job Alert 2026: BHEL, ONGC, NTPC, IOCL, SAIL, DRDO, ISRO & BEL Engineering, Trainee, Apprentice & Technician vacancies.",
    intro:
      "Browse Public Sector Undertaking (PSU) Free Job Alerts across Maharatna, Navratna, and research organizations for Engineers, Diploma holders, and ITI Apprentices.",
    keywords: ["PSU Free Job Alert", "BHEL ONGC NTPC", "DRDO ISRO Jobs", "PSU Recruitment 2026"],
    faqs: [
      {
        question: "Do PSUs hire without GATE score?",
        answer:
          "Yes. Many PSU Executive Trainee, Diploma Engineer, ITI Apprentice, and Junior Technician drives select via CBT/trade test or merit without GATE.",
      },
    ],
    match: (j) =>
      /\bpsu\b|bhel|ongc|ntpc|iocl|sail|drdo|isro|bel\b|gail|coal india|powergrid|nlc|rites|hal\b/.test(
        jobSearchHaystack(j)
      ),
  },
];

export const QUALIFICATION_HUBS: SeoHubConfig[] = [
  {
    slug: "10th-pass",
    label: "10th Pass Free Job Alert",
    h1: "10th Pass Free Job Alert 2026 – MTS, Constable, Driver, Peon & Helper Jobs",
    metaTitle: "10th Pass Free Job Alert 2026 – Latest Matric Govt & Private Jobs",
    metaDescription:
      "Find 10th Pass Free Job Alert 2026 openings: SSC MTS, Railway Group D, Driver, Peon, Guard & Apprentice vacancies with last dates & direct Apply Online links.",
    intro:
      "All active 10th Pass (SSC / Matric) Free Job Alerts across Central & State departments including MTS, Peon, Driver, Watchman, Tradesman, and Railway openings.",
    keywords: ["10th Pass Free Job Alert", "10th Pass Govt Jobs", "Matric Govt Vacancy 2026"],
    faqs: [
      {
        question: "Which govt jobs can I apply for with 10th pass qualification?",
        answer:
          "10th pass candidates can apply for SSC MTS, GD Constable, Railway Group D, India Post GDS, Driver, Attendant, and Tradesman posts.",
      },
    ],
    match: (j) =>
      j.category === "10th / 12th Pass" ||
      (j.qualificationTags || []).some((t) => /10th/i.test(t)) ||
      /\b10th\b|matric|ssc\b/.test(j.qualification.toLowerCase()),
  },
  {
    slug: "12th-pass",
    label: "12th Pass Free Job Alert",
    h1: "12th Pass Free Job Alert 2026 – CHSL, Clerk, Constable, DEO & Stenographer",
    metaTitle: "12th Pass Free Job Alert 2026 – Intermediate Govt Job Notifications",
    metaDescription:
      "Latest 12th Pass Free Job Alert 2026 notifications: Lower Division Clerk, DEO, Stenographer, Police Constable & Forest Guard jobs with Apply Online links.",
    intro:
      "Updated 12th Pass (Intermediate / +2) Free Job Alerts for Clerical, Data Entry Operator, Stenographer, Constable, and Assistant roles.",
    keywords: ["12th Pass Free Job Alert", "Intermediate Govt Jobs", "12th Pass Clerk Jobs"],
    faqs: [
      {
        question: "What are popular 12th Pass govt exams in India?",
        answer:
          "SSC CHSL, State Police Constable, LDC/Clerk, Stenographer, and NDA/Coast Guard entries regularly accept 12th pass candidates.",
      },
    ],
    match: (j) =>
      (j.qualificationTags || []).some((t) => /12th/i.test(t)) ||
      /\b12th\b|intermediate|\+2/.test(j.qualification.toLowerCase()),
  },
  {
    slug: "graduate",
    label: "Graduate Free Job Alert",
    h1: "Graduate Free Job Alert 2026 – Officer, Bank PO, CGL, PSC & Assistant Jobs",
    metaTitle: "Graduate Free Job Alert 2026 – Any Degree Govt & PSU Notifications",
    metaDescription:
      "Latest Graduate Free Job Alert 2026: SSC CGL, Bank PO/Clerk, UPSC, State PSC Group 1/2/3 & Research Fellow openings with direct official links.",
    intro:
      "Active Any-Graduate and Post-Graduate Free Job Alerts across UPSC, State PSCs, SSC CGL, Banking, and University Fellow recruitments.",
    keywords: ["Graduate Free Job Alert", "Any Degree Govt Jobs", "Graduate Sarkari Naukri"],
    faqs: [
      {
        question: "Can final-year or fresh graduates apply for these alerts?",
        answer:
          "Most Officer, Clerk, and Assistant notifications welcome fresh graduates; check the exact age & cut-off date inside each alert.",
      },
    ],
    match: (j) =>
      (j.qualificationTags || []).some((t) => /graduate|post/i.test(t)) ||
      /graduate|degree|b\.a|b\.sc|b\.com|b\.tech|m\.sc|m\.a/.test(j.qualification.toLowerCase()),
  },
  {
    slug: "engineering",
    label: "Engineering Free Job Alert",
    h1: "Engineering Free Job Alert 2026 – B.E / B.Tech JE, AE & PSU Trainee Jobs",
    metaTitle: "Engineering Free Job Alert 2026 – B.Tech, JE, AE & PSU Recruitment",
    metaDescription:
      "Latest Engineering Free Job Alert 2026 for B.E/B.Tech & M.Tech graduates: Junior Engineer, Assistant Engineer, PSU Trainee & Scientist notifications.",
    intro:
      "Verified Engineering Free Job Alerts covering Civil, Mechanical, Electrical, Electronics, and Computer Science vacancies in PSUs and Govt departments.",
    keywords: ["Engineering Free Job Alert", "B.Tech Govt Jobs 2026", "JE AE Vacancy"],
    faqs: [
      {
        question: "Are there Engineering govt jobs without GATE?",
        answer:
          "Yes, State PSC AE/JE, SSC JE, RRB JE, and several PSU/University project posts select via department exam or interview without GATE.",
      },
    ],
    match: (j) =>
      /b\.e|b\.tech|m\.tech|engineer|junior engineer|assistant engineer|gate/.test(jobSearchHaystack(j)),
  },
  {
    slug: "iti-diploma",
    label: "ITI & Diploma Free Job Alert",
    h1: "ITI & Diploma Free Job Alert 2026 – Apprentice, Technician, Lineman & JE",
    metaTitle: "ITI & Diploma Free Job Alert 2026 – Technician & Apprentice Notifications",
    metaDescription:
      "Latest ITI & Diploma Free Job Alert 2026: Electrician, Fitter, Lineman, Technician, Operator & Polytechnic Diploma vacancies with official Apply links.",
    intro:
      "Active ITI and Polytechnic Diploma Free Job Alerts across Railways, Electricity Boards, PSUs, and Defense Workshops.",
    keywords: ["ITI Free Job Alert", "Diploma Govt Jobs 2026", "ITI Apprentice Vacancy"],
    faqs: [
      {
        question: "Which trades have the most ITI Free Job Alerts?",
        answer:
          "Electrician, Fitter, Welder, Wireman, Machinist, and COPA trades see frequent recruitment in Railways, Power DISCOMs, and PSUs.",
      },
    ],
    match: (j) =>
      (j.qualificationTags || []).some((t) => /iti|diploma/i.test(t)) ||
      /\biti\b|diploma|polytechnic|ncvt|scvt|lineman|apprentice/.test(jobSearchHaystack(j)),
  },
];

function isExpiredIso(lastDateISO: string, category: string): boolean {
  const cat = (category || "").toLowerCase();
  if (cat.includes("result") || cat.includes("admit card")) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(lastDateISO || "")) return false;
  const todayIso = new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return lastDateISO < todayIso;
}

export function getAllJobs(): JobAlert[] {
  const list = jobsData as JobAlert[];
  return [...list]
    .filter((j) => !isExpiredIso(j.lastDateISO, j.category))
    .sort((a, b) => (b.postDateISO || "").localeCompare(a.postDateISO || ""));
}

export function getJobBySlug(slug: string): JobAlert | undefined {
  return getAllJobs().find((job) => job.slug === slug);
}

export function getTrendingJobs(limit = 9): JobAlert[] {
  const all = getAllJobs();
  const trending = all.filter((j) => j.trending || j.isNew);
  return (trending.length > 0 ? trending : all).slice(0, limit);
}

export function getRelatedJobs(current: JobAlert, limit = 8): JobAlert[] {
  const all = getAllJobs().filter((j) => j.slug !== current.slug);
  const sameState = all.filter((j) => normalizeStateName(j.state) === normalizeStateName(current.state));
  const sameCategory = all.filter((j) => j.category === current.category && !sameState.includes(j));
  return [...sameState, ...sameCategory].slice(0, limit);
}

export function getJobsByState(stateSlug: string): JobAlert[] {
  const state = INDIAN_STATES.find((s) => s.slug === stateSlug);
  if (!state) return [];
  const all = getAllJobs();
  if (state.slug === "all-india") return all.filter((j) => normalizeStateName(j.state) === "All India");
  return all.filter((j) => normalizeStateName(j.state) === state.name);
}

export function getStateCounts(jobs: JobAlert[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const s of INDIAN_STATES) {
    counts[s.slug] = 0;
  }
  for (const job of jobs) {
    const norm = normalizeStateName(job.state);
    const meta = INDIAN_STATES.find((s) => s.name === norm);
    if (meta) {
      counts[meta.slug] = (counts[meta.slug] || 0) + 1;
    }
  }
  return counts;
}

export function getCategoryHub(slug: string): SeoHubConfig | undefined {
  return CATEGORY_HUBS.find((c) => c.slug === slug);
}

export function getQualificationHub(slug: string): SeoHubConfig | undefined {
  return QUALIFICATION_HUBS.find((q) => q.slug === slug);
}

export function getJobFaqs(job: JobAlert): JobFaqItem[] {
  if (job.faq && job.faq.length > 0) return job.faq;
  return [
    {
      question: `What is the last date to apply for ${job.shortBoard} ${job.postName}?`,
      answer: `The last date to submit applications for ${job.recruitmentBoard} (${job.postName}) is ${job.lastDate}. Application window started from ${job.importantDates.applyStartDate}.`,
    },
    {
      question: `How many vacancies are released under ${job.advtNo || job.shortBoard}?`,
      answer: `${job.recruitmentBoard} has announced ${job.totalVacancies} for ${job.postName} in ${job.state}.`,
    },
    {
      question: `What is the educational qualification and age limit for ${job.shortBoard} recruitment?`,
      answer: `Required qualification is ${job.qualification}. Age limit is ${job.ageLimit.minAge} to ${job.ageLimit.maxAge} (as on ${job.ageLimit.ageAsOn}), with category relaxation as per govt norms.`,
    },
    {
      question: `What is the application fee and where can I apply online?`,
      answer: `General/OBC fee is ${job.applicationFee.generalObc} and SC/ST/PwD fee is ${job.applicationFee.scStPwd}. Use the direct Apply Online or Official Notification PDF links on this page.`,
    },
  ];
}

export function buildJobPostingJsonLd(job: JobAlert) {
  return {
    "@context": "https://schema.org/",
    "@type": "JobPosting",
    title: `${job.recruitmentBoard} — ${job.postName} (${job.totalVacancies})`,
    description: `${job.summary} Qualification: ${job.qualification}. Salary: ${job.salaryText || "As per Official Pay Scale"}. Last Date to Apply: ${job.lastDate}. Advt No: ${job.advtNo}.`,
    identifier: {
      "@type": "PropertyValue",
      name: job.recruitmentBoard,
      value: job.advtNo || job.id,
    },
    datePosted: job.postDateISO,
    validThrough: `${job.lastDateISO}T23:59:59+05:30`,
    employmentType: job.jobPostingMeta.employmentType || "FULL_TIME",
    directApply: true,
    hiringOrganization: {
      "@type": "Organization",
      name: job.recruitmentBoard,
      sameAs: job.importantLinks.officialWebsite || SITE_URL,
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: job.jobPostingMeta.jobLocation || job.state,
        addressRegion: job.state,
        addressCountry: "IN",
      },
    },
    baseSalary: {
      "@type": "MonetaryAmount",
      currency: "INR",
      value: {
        "@type": "QuantitativeValue",
        minValue: job.jobPostingMeta.baseSalaryMin || 18000,
        maxValue: job.jobPostingMeta.baseSalaryMax || 65000,
        unitText: "MONTH",
      },
    },
  };
}

export function buildItemListJsonLd(name: string, pageUrl: string, jobs: JobAlert[]) {
  return {
    "@type": "ItemList",
    name,
    url: pageUrl,
    numberOfItems: jobs.length,
    itemListElement: jobs.slice(0, 25).map((job, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `${SITE_URL}/jobs/${job.slug}`,
      name: `${job.shortBoard} ${job.postName} (${job.totalVacancies})`,
    })),
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "DutyPe Free Job Alert",
        url: SITE_URL,
        logo: `${SITE_URL}/dutype-logo.webp`,
        parentOrganization: {
          "@type": "Organization",
          name: "DutyPe",
          url: "https://dutype.in",
        },
      },
      {
        "@type": "WebSite",
        name: "Free Job Alert 2026 – DutyPe",
        url: SITE_URL,
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}
