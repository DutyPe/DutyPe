import rawData from "@data/alert-jobs.json";

export interface DirectAlertJob {
  id: string;
  slug: string;
  title: string;
  companyName: string;
  workType: string;
  department: string;
  postName: string;
  location: string;
  state: string;
  totalVacancies: string;
  employmentType: string;
  whoCanApply: string;
  salaryPill: string;
  experiencePill: string;
  isUrgent: boolean;
  isVerified: boolean;
  hrPhone: string;
  categories: string[];
  postDate: string;
  postDateISO: string;
  lastDateISO?: string;
  jobHash?: string;
  qualificationItems: string[];
  salaryAndDuty: string[];
  benefits: string[];
  documentsRequired: string[];
  selectionProcess: string[];
  interviewDetails: string[];
  sourceUrl: string;
}

export const SITE_URL = "https://jobalerts.dutype.in";

export function getAllDirectJobs(): DirectAlertJob[] {
  return (rawData as unknown as DirectAlertJob[])
    .slice()
    .sort((a, b) => (b.postDateISO || "").localeCompare(a.postDateISO || ""));
}

export function getDirectJobBySlug(slug: string): DirectAlertJob | undefined {
  return getAllDirectJobs().find((j) => j.slug === slug);
}

export function getDirectStates(jobs: DirectAlertJob[]): string[] {
  const counts: Record<string, number> = {};
  for (const j of jobs) counts[j.state] = (counts[j.state] || 0) + 1;
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([s]) => s);
}
