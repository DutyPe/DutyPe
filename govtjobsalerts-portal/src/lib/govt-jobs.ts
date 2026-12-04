import rawData from "@data/govt-jobs.json";

export interface GovtJobItem {
  id: string;
  slug: string;
  title: string;
  isPinned: boolean;
  section: string;
  tags: string[];
  organization: string;
  postName: string;
  totalVacancies: string;
  location: string;
  applicationMode: string;
  qualification: string;
  postDate: string;
  postDateISO: string;
  lastDate: string;
  lastDateISO?: string;
  jobHash?: string;
  overview: Record<string, string>;
  importantDates: Array<{ event: string; date: string }>;
  applicationFee: Array<{ category: string; amount: string }>;
  vacancyTables: Array<{ headers: string[]; rows: string[][] }>;
  importantLinks: Array<{ label: string; url: string }>;
  summary: string;
  sourceUrl: string;
}

export const SITE_URL = "https://govtjobsalerts.dutype.in";

export const BOX_SECTIONS = [
  "New Updates",
  "Upcoming",
  "State Job News",
  "Central Job News",
  "Admit Card",
  "Result"
] as const;

export function getAllGovtJobs(): GovtJobItem[] {
  return (rawData as unknown as GovtJobItem[])
    .slice()
    .sort((a, b) => (b.postDateISO || "").localeCompare(a.postDateISO || ""));
}

export function getGovtJobBySlug(slug: string): GovtJobItem | undefined {
  return getAllGovtJobs().find((j) => j.slug === slug);
}

export function getJobsForBox(jobs: GovtJobItem[], section: string): GovtJobItem[] {
  if (section === "New Updates") {
    return jobs.slice(0, 22);
  }
  return jobs.filter((j) => j.section === section).slice(0, 22);
}
