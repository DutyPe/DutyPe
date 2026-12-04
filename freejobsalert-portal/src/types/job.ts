export type JobCategory =
  | "All India Govt Jobs"
  | "State Govt (TS / AP)"
  | "Bank Jobs"
  | "Railway Jobs"
  | "10th / 12th Pass"
  | "Admit Cards"
  | "Results";

export interface ImportantDates {
  notificationDate: string;
  applyStartDate: string;
  lastDate: string;
  feeLastDate: string;
  examDate: string;
  admitCardDate?: string;
}

export interface ApplicationFee {
  generalObc: string;
  scStPwd: string;
  female: string;
  paymentMode: string;
}

export interface AgeLimit {
  minAge: string;
  maxAge: string;
  ageAsOn: string;
  relaxationNote: string;
}

export interface VacancyRow {
  postName: string;
  totalPosts: string;
  payScale: string;
  eligibility: string;
}

export interface ImportantLinks {
  applyOnline: string;
  officialNotificationPdf: string;
  officialWebsite: string;
  admitCardUrl?: string;
  resultUrl?: string;
}

export interface JobPostingMeta {
  employmentType: "FULL_TIME" | "CONTRACTOR" | "TEMPORARY" | "INTERN";
  baseSalaryMin: number;
  baseSalaryMax: number;
  jobLocation: string;
}

export interface JobFaqItem {
  question: string;
  answer: string;
}

export interface JobAlert {
  id: string;
  slug: string;
  postDate: string;
  postDateISO: string;
  updatedDate: string;
  recruitmentBoard: string;
  shortBoard: string;
  title: string;
  postName: string;
  totalVacancies: string;
  category: JobCategory;
  state: string;
  qualification: string;
  qualificationTags: string[];
  lastDate: string;
  lastDateISO: string;
  advtNo: string;
  trending: boolean;
  isNew: boolean;
  tickerColor: "red" | "blue" | "green" | "amber";
  summary: string;
  salaryText?: string;
  selectionProcess?: string[];
  howToApply?: string[];
  faq?: JobFaqItem[];
  importantDates: ImportantDates;
  applicationFee: ApplicationFee;
  ageLimit: AgeLimit;
  vacancyDetails: VacancyRow[];
  importantLinks: ImportantLinks;
  jobPostingMeta: JobPostingMeta;
  source?: string;
  sourceUrl?: string;
}
