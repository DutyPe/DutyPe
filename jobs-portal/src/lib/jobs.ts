import jobsData from "@data/jobs.json";
import { JobAlert, JobCategory, JobFaqItem } from "@/types/job";
import { INDIAN_STATES, normalizeStateName } from "@/lib/states";

export const SITE_URL = "https://jobs.dutype.in";

export const CATEGORIES: JobCategory[] = [
  "All India Govt Jobs",
  "State Govt (TS / AP)",
  "Bank Jobs",
  "Railway Jobs",
  "10th / 12th Pass",
  "Admit Cards",
  "Results"
];

export const CATEGORY_ANCHORS: Record<JobCategory, string> = {
  "All India Govt Jobs": "all-india-govt",
  "State Govt (TS / AP)": "state-govt-ts-ap",
  "Bank Jobs": "bank-jobs",
  "Railway Jobs": "railway-jobs",
  "10th / 12th Pass": "10th-12th-pass",
  "Admit Cards": "admit-cards",
  Results: "results"
};

export function getAllJobs(): JobAlert[] {
  const list = jobsData as JobAlert[];
  return [...list].sort((a, b) => (b.postDateISO || "").localeCompare(a.postDateISO || ""));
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
  return all.filter((j) => {
    const st = normalizeStateName(j.state);
    return st === state.name;
  });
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

export function getJobFaqs(job: JobAlert): JobFaqItem[] {
  if (job.faq && job.faq.length > 0) return job.faq;
  return [
    {
      question: `What is the last date to apply for ${job.shortBoard} ${job.postName}?`,
      answer: `The last date to submit applications for ${job.recruitmentBoard} (${job.postName}) is ${job.lastDate}. Online/offline application window starts from ${job.importantDates.applyStartDate}.`
    },
    {
      question: `How many vacancies are released under ${job.advtNo || job.shortBoard}?`,
      answer: `${job.recruitmentBoard} has announced ${job.totalVacancies} for ${job.postName} in ${job.state}.`
    },
    {
      question: `What is the educational qualification and age limit for ${job.shortBoard} recruitment?`,
      answer: `Required qualification is ${job.qualification}. Age limit is ${job.ageLimit.minAge} to ${job.ageLimit.maxAge} (as on ${job.ageLimit.ageAsOn}), with category relaxation as per rules.`
    },
    {
      question: `What is the application fee and where can I apply online?`,
      answer: `General/OBC fee is ${job.applicationFee.generalObc} and SC/ST/PwD fee is ${job.applicationFee.scStPwd}. Use the direct Apply Online or Official Notification PDF links on this page.`
    }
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
      value: job.advtNo || job.id
    },
    datePosted: job.postDateISO,
    validThrough: `${job.lastDateISO}T23:59:59+05:30`,
    employmentType: job.jobPostingMeta.employmentType || "FULL_TIME",
    hiringOrganization: {
      "@type": "Organization",
      name: job.recruitmentBoard,
      sameAs: job.importantLinks.officialWebsite
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: job.jobPostingMeta.jobLocation || job.state,
        addressRegion: job.state,
        addressCountry: "IN"
      }
    },
    baseSalary: {
      "@type": "MonetaryAmount",
      currency: "INR",
      value: {
        "@type": "QuantitativeValue",
        minValue: job.jobPostingMeta.baseSalaryMin || 18000,
        maxValue: job.jobPostingMeta.baseSalaryMax || 65000,
        unitText: "MONTH"
      }
    }
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "DutyPe Job Alerts",
        url: SITE_URL,
        logo: `${SITE_URL}/dutype-logo.webp`,
        parentOrganization: {
          "@type": "Organization",
          name: "DutyPe",
          url: "https://dutype.in"
        }
      },
      {
        "@type": "WebSite",
        name: "DutyPe Job Alerts",
        url: SITE_URL,
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/?q={search_term_string}`,
          "query-input": "required name=search_term_string"
        }
      }
    ]
  };
}
