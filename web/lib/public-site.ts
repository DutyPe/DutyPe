import type { Metadata } from "next";

export const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.dutype.app";
export const APP_STORE_URL = "https://apps.apple.com/app/dutype";
export const SUPPORT_EMAIL = "support@dutype.in";
export const FEEDBACK_EMAIL = "support@dutype.in";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://dutype.in";

export const siteMeta = {
  name: "DutyPe",
  companyName: "DutyPe Technologies Private Limited",
  supportEmail: "support@dutype.in",
  strapline: "Local jobs near you",
  description:
    "Find local jobs near you. Connect workers with employers instantly. No middlemen, no fees."
};

export const coreSeoKeywords = [
  "jobs near me",
  "local jobs",
  "part time jobs",
  "full time jobs",
  "delivery jobs",
  "driver jobs",
  "maid jobs",
  "warehouse jobs",
  "daily wage jobs",
  "blue collar jobs",
  "worker hiring app",
  "hire workers near me",
  "job search app india",
  "hyperlocal hiring",
  "DutyPe"
];

export const primaryNav = [
  { href: "/", label: "Home" },
  { href: "/jobs", label: "Find jobs" },
  { href: "/guides", label: "Worker guides" },
  { href: "/about", label: "About us" },
  { href: "/employer", label: "For employers" },
  { href: "/safety", label: "Safety" }
];

export const footerGroups = [
  {
    title: "Company",
    links: [
      { href: "/about", label: "About DutyPe" },
      { href: "/guides", label: "Career & worker guides" },
      { href: "/employer", label: "For employers" },
      { href: "/safety", label: "Safety guidelines" }
    ]
  },
  {
    title: "Portals",
    links: [
      { href: "https://jobs.dutype.in", label: "Jobs Portal" },
      { href: "https://govtjobsalerts.dutype.in", label: "Govt Jobs Alerts" },
      { href: "https://jobalerts.dutype.in", label: "Job Alerts" },
      { href: "https://freejobsalert.dutype.in", label: "Free Job Alert" }
    ]
  },
  {
    title: "Support",
    links: [
      { href: "/contact", label: "Contact us" },
      { href: "/faq", label: "Help centre & FAQ" },
      { href: `mailto:${SUPPORT_EMAIL}`, label: "Email support" }
    ]
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of service" },
      { href: "/refund", label: "Refund policy" }
    ]
  }
];

export const homeBenefits = [
  {
    title: "Jobs near you",
    description:
      "Find jobs within walking distance or a short commute. DutyPe shows you openings based on your exact location — 1 km, 5 km, or 10 km radius."
  },
  {
    title: "Instant apply",
    description:
      "Apply to jobs with one tap. No lengthy forms, no waiting. Your profile is shared directly with the employer so you can get hired faster."
  },
  {
    title: "Daily payments",
    description:
      "Many jobs offer daily or weekly payments. Get paid for your work quickly without waiting for monthly salary cycles."
  },
  {
    title: "Safe and verified",
    description:
      "All employers are verified for your safety. Report suspicious activity anytime. Your safety is our top priority — never pay to get a job."
  },
  {
    title: "Direct chat",
    description:
      "Chat directly with employers. No middlemen taking your money. Negotiate terms and discuss job details instantly through the app."
  },
  {
    title: "Free for workers",
    description:
      "100 percent free for job seekers. Never pay to find a job on DutyPe. We believe finding work should be accessible to everyone."
  }
];

export const homeCategories = [
  { href: "/jobs-near-me", label: "Jobs Near Me" },
  { href: "/driver-jobs", label: "Driver Jobs" },
  { href: "/maid-jobs", label: "Maid Jobs" },
  { href: "/delivery-jobs", label: "Delivery Jobs" },
  { href: "/part-time-jobs", label: "Part-Time Jobs" },
  { href: "/warehouse-jobs", label: "Warehouse Jobs" }
];

export const jobDirectoryCategories = [
  { slug: "delivery", name: "Delivery", icon: "truck", tone: "mint", description: "Food, groceries & parcels", keywords: "courier rider bike delivery boy" },
  { slug: "driver", name: "Driving", icon: "car-front", tone: "blue", description: "Personal & commercial drivers", keywords: "driver cab taxi car transport" },
  { slug: "retail", name: "Retail & sales", icon: "store", tone: "rose", description: "Shops, stores & showrooms", keywords: "cashier shopkeeper sales associate" },
  { slug: "cook", name: "Cooking", icon: "chef-hat", tone: "yellow", description: "Home kitchens & restaurants", keywords: "cook chef kitchen food hotel" },
  { slug: "maid", name: "Housekeeping", icon: "house", tone: "rose", description: "Homes & household support", keywords: "maid housekeeper domestic house help" },
  { slug: "warehouse", name: "Warehouse", icon: "warehouse", tone: "yellow", description: "Packing, sorting & logistics", keywords: "picker packer stock loading dispatch" },
  { slug: "security", name: "Security", icon: "shield-check", tone: "mint", description: "Offices, stores & communities", keywords: "guard watchman night shift" },
  { slug: "helper", name: "Helper & support", icon: "wrench", tone: "blue", description: "Shops, offices & everyday support", keywords: "assistant labour labor general helper" },
  { slug: "cleaner", name: "Cleaning", icon: "sparkles", tone: "blue", description: "Offices & shared spaces", keywords: "cleaner janitor housekeeping hospital" },
  { slug: "part-time", name: "Part-time", icon: "clock-3", tone: "mint", description: "Flexible hours & weekend shifts", keywords: "part time evening morning weekend student" },
  { slug: "daily-wage", name: "Daily wage", icon: "wallet", tone: "yellow", description: "Daily shifts & short-term work", keywords: "daily payment construction event staffing labour" },
  { slug: "peon", name: "Office support", icon: "clipboard-list", tone: "rose", description: "Office assistants & admin support", keywords: "peon runner school documents" }
] as const;

export type JobDirectoryCategory = (typeof jobDirectoryCategories)[number];

export const jobDirectoryCities = [
  "Hyderabad", "Bengaluru", "Bangalore", "Delhi", "Mumbai", "Chennai", "Kolkata", "Pune",
  "Ahmedabad", "Jaipur", "Lucknow", "Surat", "Kochi", "Visakhapatnam", "Patna", "Indore",
  "Nagpur", "Chandigarh", "Bhopal", "Bhubaneswar", "Vijayawada", "Warangal", "Tirupati",
  "Guntur", "Kakinada", "Karimnagar", "Nellore", "Anantapur", "Nizamabad", "Rajahmundry",
  "Khammam"
];

export function getJobDiscovery(searchText = "", requestedCity = "") {
  const query = searchText.trim().slice(0, 200);
  const city = jobDirectoryCities.find(
    (name) => name.toLowerCase() === requestedCity.trim().toLowerCase()
  ) ?? "";
  const terms = query.toLowerCase().replace(/\b(jobs?|work|vacancies|vacancy)\b/g, " ").split(/[\s-]+/).filter(Boolean);
  const categories = jobDirectoryCategories.filter((category) => {
    const searchable = `${category.name} ${category.description} ${category.keywords}`.toLowerCase();
    return terms.every((term) => searchable.includes(term));
  });

  return { query, city, categories };
}

export function jobCategoryHref(category: JobDirectoryCategory, city = "") {
  const knownCity = getJobDiscovery("", city).city;
  return `/${category.slug}-jobs${knownCity ? `-${knownCity.toLowerCase()}` : ""}`;
}

export const homeStats = [
  { value: "10K+", label: "Active Jobs" },
  { value: "50K+", label: "Workers" },
  { value: "5K+", label: "Employers" },
  { value: "100+", label: "Cities" }
];

export const cityLandingTargets = [
  "Hyderabad",
  "Bangalore",
  "Delhi",
  "Mumbai",
  "Ahmedabad",
  "Vijayawada",
  "Warangal"
];

export type LegacyPageTone = "default" | "highlight" | "warning" | "neutral";

export type LegacyPageBlock =
  | {
      kind: "copy";
      title: string;
      paragraphs: string[];
      tone?: LegacyPageTone;
    }
  | {
      kind: "list";
      title: string;
      intro?: string;
      items: string[];
      tone?: LegacyPageTone;
    }
  | {
      kind: "faq";
      title: string;
      items: { question: string; answer: string }[];
      tone?: LegacyPageTone;
    }
  | {
      kind: "contact";
      title: string;
      items: {
        label: string;
        value: string;
        note: string;
        href?: string;
      }[];
      tone?: LegacyPageTone;
    }
  | {
      kind: "table";
      title: string;
      intro?: string;
      columns: [string, string];
      rows: [string, string][];
      tone?: LegacyPageTone;
    };

export type LegacyPageDescriptor = {
  slug: string;
  title: string;
  city?: string;
  description: string;
  eyebrow: string;
  intro: string;
  highlights: string[];
  blocks: LegacyPageBlock[];
  seoKeywords?: string[];
  ctaTitle?: string;
  ctaCopy?: string;
  ctaHref?: string;
  ctaLabel?: string;
  category?: {
    slug: string;
    city: string | null;
    salary: string;
  };
};

export type PublicJobRouteData = {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  shift: string;
  summary: string;
  trustSignals: string[];
  features: string[];
};

export type PublicWorkerRouteData = {
  id: string;
  name: string;
  role: string;
  city: string;
  summary: string;
  trustSignals: string[];
  features: string[];
};

export type PublicEmployerRouteData = {
  id: string;
  company: string;
  industry: string;
  city: string;
  summary: string;
  trustSignals: string[];
  features: string[];
};

export type DeepLinkKind =
  | "home"
  | "job"
  | "worker"
  | "employer"
  | "refer"
  | "application"
  | "chat"
  | "profile"
  | "notifications";

type CategoryDetails = {
  label: string;
  shortLabel: string;
  intro: string;
  salary: string;
  roles: string[];
};

const cityNames: Record<string, string> = {
  hyderabad: "Hyderabad",
  bengaluru: "Bengaluru",
  bangalore: "Bangalore",
  delhi: "Delhi",
  mumbai: "Mumbai",
  chennai: "Chennai",
  kolkata: "Kolkata",
  pune: "Pune",
  ahmedabad: "Ahmedabad",
  jaipur: "Jaipur",
  lucknow: "Lucknow",
  surat: "Surat",
  kochi: "Kochi",
  visakhapatnam: "Visakhapatnam",
  patna: "Patna",
  indore: "Indore",
  nagpur: "Nagpur",
  chandigarh: "Chandigarh",
  bhopal: "Bhopal",
  bhubaneswar: "Bhubaneswar",
  vijayawada: "Vijayawada",
  warangal: "Warangal",
  anantapur: "Anantapur",
  guntur: "Guntur",
  kakinada: "Kakinada",
  karimnagar: "Karimnagar",
  khammam: "Khammam",
  nellore: "Nellore",
  nizamabad: "Nizamabad",
  rajahmundry: "Rajahmundry",
  tirupati: "Tirupati"
};

const categoryDetails: Record<string, CategoryDetails> = {
  delivery: {
    label: "Delivery jobs",
    shortLabel: "Delivery",
    intro:
      "Fast-moving roles for parcel, grocery, food, and hyperlocal logistics partners.",
    salary: "Usually Rs 14,000 to Rs 28,000 per month plus incentives.",
    roles: [
      "Food delivery partner",
      "Grocery delivery rider",
      "Parcel pickup executive",
      "Last-mile delivery associate"
    ]
  },
  driver: {
    label: "Driver jobs",
    shortLabel: "Driver",
    intro:
      "Driving openings across personal driver, commercial vehicle, and local transport roles.",
    salary: "Usually Rs 16,000 to Rs 30,000 per month depending on vehicle and shift.",
    roles: [
      "Personal driver",
      "Cab driver",
      "Delivery van driver",
      "Commercial vehicle driver"
    ]
  },
  maid: {
    label: "Maid jobs",
    shortLabel: "Maid",
    intro:
      "Household support openings including cleaning, routine upkeep, and family assistance.",
    salary: "Usually Rs 10,000 to Rs 22,000 per month depending on schedule.",
    roles: [
      "Part-time maid",
      "Full-time maid",
      "House cleaner",
      "Live-in domestic helper"
    ]
  },
  cook: {
    label: "Cook jobs",
    shortLabel: "Cook",
    intro:
      "Cooking roles for homes, hostels, tiffin centers, cafes, and small kitchens.",
    salary: "Usually Rs 12,000 to Rs 26,000 per month depending on cuisine and hours.",
    roles: [
      "Home cook",
      "Breakfast cook",
      "Tiffin cook",
      "Assistant kitchen cook"
    ]
  },
  cleaner: {
    label: "Cleaner jobs",
    shortLabel: "Cleaner",
    intro:
      "Cleaning roles across homes, offices, clinics, apartments, and commercial buildings.",
    salary: "Usually Rs 10,000 to Rs 20,000 per month.",
    roles: [
      "Office cleaner",
      "House cleaner",
      "Apartment maintenance cleaner",
      "Clinic cleaning staff"
    ]
  },
  helper: {
    label: "Helper jobs",
    shortLabel: "Helper",
    intro:
      "General helper roles where reliability, availability, and local access matter most.",
    salary: "Usually Rs 11,000 to Rs 22,000 per month.",
    roles: [
      "Shop helper",
      "Packing helper",
      "Office helper",
      "Operations helper"
    ]
  },
  "daily-wage": {
    label: "Daily wage jobs",
    shortLabel: "Daily wage",
    intro:
      "Short-cycle work where workers want fast payouts and employers need quick staffing.",
    salary: "Usually Rs 500 to Rs 1,200 per day depending on role and city.",
    roles: [
      "Daily shift helper",
      "Daily cleaning work",
      "Festival staffing",
      "Temporary loading work"
    ]
  },
  "part-time": {
    label: "Part-time jobs",
    shortLabel: "Part-time",
    intro:
      "Flexible jobs for students, homemakers, and workers balancing multiple responsibilities.",
    salary: "Usually Rs 6,000 to Rs 18,000 per month depending on shift pattern.",
    roles: [
      "Evening shift staff",
      "Morning housekeeping",
      "Weekend support",
      "Flexible delivery work"
    ]
  },
  peon: {
    label: "Peon jobs",
    shortLabel: "Peon",
    intro:
      "Office-running roles focused on file movement, supplies, support errands, and basic upkeep.",
    salary: "Usually Rs 10,000 to Rs 18,000 per month.",
    roles: [
      "Office peon",
      "School office assistant",
      "Admin runner",
      "Document support staff"
    ]
  },
  security: {
    label: "Security jobs",
    shortLabel: "Security",
    intro:
      "Security guard and watchman roles across apartments, offices, warehouses, and retail.",
    salary: "Usually Rs 13,000 to Rs 24,000 per month.",
    roles: [
      "Security guard",
      "Apartment watchman",
      "Night shift guard",
      "Retail security staff"
    ]
  },
  warehouse: {
    label: "Warehouse jobs",
    shortLabel: "Warehouse",
    intro:
      "Logistics and backend operations jobs in fulfillment, sorting, packing, and dispatch.",
    salary: "Usually Rs 12,000 to Rs 24,000 per month.",
    roles: [
      "Warehouse picker",
      "Packing associate",
      "Sorting staff",
      "Dispatch helper"
    ]
  },
  retail: {
    label: "Retail jobs",
    shortLabel: "Retail",
    intro:
      "Sales, cashier, and store assistant roles across supermarkets, showrooms, malls, and local shops.",
    salary: "Usually Rs 10,000 to Rs 25,000 per month.",
    roles: [
      "Sales associate",
      "Cashier",
      "Store keeper",
      "Supermarket staff",
      "Showroom assistant",
      "Mall staff"
    ]
  }
};

const staticPages: Record<string, LegacyPageDescriptor> = {
  privacy: {
    slug: "privacy",
    title: "Privacy Policy",
    description:
      "Learn what DutyPe collects, how data is used, and the privacy rights available to workers and employers.",
    eyebrow: "Legal",
    intro:
      "We collect only what is needed to connect workers with employers, support safety checks, and keep the marketplace reliable.",
    highlights: [
      "We never sell personal data.",
      "Location is meant for nearby job discovery.",
      "Account deletion and notification controls remain part of the product promise."
    ],
    blocks: [
      {
        kind: "copy",
        title: "Summary",
        paragraphs: [
          "We collect only what is necessary to connect workers with employers. We never sell your data. You can request deletion of your account."
        ],
        tone: "highlight"
      },
      {
        kind: "list",
        title: "Information we collect",
        intro: "When you use DutyPe, the platform may collect:",
        items: [
          "Account information such as phone number, name, role (worker or employer), and optional profile photo.",
          "Location data to show jobs near you, find nearby workers for urgent posts, and send the nearest service partner to a booking.",
          "Job posts, applications, calls you start from the app, hires, ratings and reports.",
          "DutyPe Services bookings: service, address, location, time, price, start code, and the partner who did the work.",
          "Service partners: skills, experience, how your skill can be checked, credit top-ups (amount and UPI reference), jobs done and ratings. We check your ID on a call; we do not store copies of Aadhaar.",
          "Messages you send to DutyPe AI, used to answer you and to improve the assistant.",
          "Details given to a DutyPe field agent when you register at a DutyPe help desk, with your consent.",
          "Basic device information for app quality, security, fraud prevention and optimization."
        ]
      },
      {
        kind: "list",
        title: "How we use it",
        items: [
          "Show relevant jobs near your location.",
          "Connect workers with employers.",
          "Send job alerts, chat updates, and application updates.",
          "Prevent fraud, abuse, and unsafe activity.",
          "Improve service quality and marketplace reliability."
        ]
      },
      {
        kind: "list",
        title: "Sharing and storage",
        items: [
          "Employers see a worker's profile when the worker applies. A worker's phone number is shown to an employer only when the worker applies or calls, and that reveal is recorded.",
          "For a home-service booking, the customer's name, phone, address and location are shared only with the partner who accepts it; the customer sees the partner's name, phone and rating.",
          "Service providers that process data for us: Google Firebase and Cloud (accounts, database, notifications), Microsoft Azure (DutyPe AI), Meta WhatsApp (OTP and messages), and maps. They may use it only to provide their service to DutyPe.",
          "We share records with the police, courts or government when the law requires it, and we may report misuse to the police on our own when someone's safety, money or property is at risk.",
          "Data is transmitted using encrypted connections and stored on secure cloud systems."
        ]
      },
      {
        kind: "list",
        title: "Your rights",
        items: [
          "Request access to your stored data.",
          "Correct inaccurate profile information.",
          "Delete your account and associated data (we delete within 30 days, except records the law or an open safety, fraud or payment case requires us to keep).",
          "Disable notifications and location access from your settings.",
          "These rights are given under the Digital Personal Data Protection Act, 2023. Write to the grievance contact below; we reply within 30 days."
        ]
      },
      {
        kind: "copy",
        title: "Location data",
        paragraphs: [
          "Location is collected only when the app is open. You can disable location access in your device settings at any time."
        ]
      },
      {
        kind: "copy",
        title: "Children's privacy",
        paragraphs: [
          "DutyPe is not intended for users under 18 years of age. We do not knowingly collect personal information from children."
        ],
        tone: "warning"
      },
      {
        kind: "copy",
        title: "Policy updates",
        paragraphs: [
          "Last updated: October 3, 2026. We may update this privacy policy from time to time. Changes will be reflected on this page with a revised date."
        ],
        tone: "neutral"
      }
    ],
    ctaTitle: "Privacy questions",
    ctaCopy: `Email ${SUPPORT_EMAIL} for privacy, deletion, or account-data requests.`,
    ctaHref: `mailto:${SUPPORT_EMAIL}`,
    ctaLabel: "Email support"
  },
  terms: {
    slug: "terms",
    title: "Terms of Service",
    description:
      "DutyPe connects workers with employers. The platform is not an employer, and misuse, fraud, or worker-charging behavior is prohibited.",
    eyebrow: "Legal",
    intro:
      "DutyPe is a local jobs marketplace connecting workers with employers directly. Use the platform honestly and safely.",
    highlights: [
      "Workers should never pay to get a job.",
      "Employers must post genuine openings and pay as promised.",
      "Misuse gets the account blocked and is reported to the police.",
      "Referral rewards are promotional and subject to verification."
    ],
    blocks: [
      {
        kind: "copy",
        title: "Platform role",
        paragraphs: [
          "DutyPe connects workers and employers. It is a marketplace platform, not an employer or employment agency.",
          "DutyPe Services connects customers with independent service partners (cleaners, electricians, plumbers, AC and appliance technicians and others). Partners are not DutyPe employees; they do the work and are responsible for it. DutyPe sets the listed price, verifies partners, and helps when something goes wrong."
        ],
        tone: "highlight"
      },
      {
        kind: "list",
        title: "Job types and pay",
        items: [
          "Regular jobs (vacancies) are steady jobs paid weekly or monthly: ₹3,000 to ₹40,000 a month or ₹1,000 to ₹10,000 a week; full-time work at least ₹8,000 a month or ₹2,000 a week.",
          "Urgent posts are short work (hours to a couple of days) paid the same day: ₹200 to ₹2,000 per person.",
          "Employers must pay at least the minimum wage that applies under Telangana / Indian law for the work.",
          "DutyPe may change these limits; the app always shows the current ones."
        ]
      },
      {
        kind: "list",
        title: "Basic eligibility",
        items: [
          "Users must be at least 18 years old.",
          "Profiles and job posts must use accurate information.",
          "A valid phone number is required for account operation."
        ]
      },
      {
        kind: "list",
        title: "Worker rules",
        items: [
          "Apply only to jobs you genuinely want and can do.",
          "Use your own name, photo and phone. Do not send another person in your place.",
          "Provide honest skill and experience details.",
          "Show up on time, behave respectfully, and tell the employer early if you cannot come.",
          "While you are on an urgent job, a DutyPe Services job, or were just hired, you cannot apply for new jobs until it is completed.",
          "Never pay any fee to get a job, and report anyone who asks."
        ]
      },
      {
        kind: "list",
        title: "Employer rules",
        items: [
          "Post only genuine, legal job opportunities with accurate pay, role, location, and schedule.",
          "Do not charge workers any fee for a job, training, uniform or ID.",
          "Pay workers on time as promised. Do not hold back wages or keep a worker's ID, phone or documents.",
          "Provide safe working conditions and treat workers with respect. No child labour (no one below 14; no one below 18 in hazardous work) and no bonded labour.",
          "Use workers' phone numbers and details only for the job they applied to."
        ]
      },
      {
        kind: "list",
        title: "Service partner rules (DutyPe Services)",
        items: [
          "Accept only jobs you can reach on time and are trained for. Skilled categories (electrical, AC, plumbing, appliances, carpentry, painting) are given only after DutyPe checks your skill.",
          "Carry the tools listed for the job, start work only with the customer's start code, and tell the price before any extra work or parts.",
          "Collect only the amount shown in the app (cash or UPI). Parts are charged at the bill price. No tips, travel charges or side deals.",
          "DutyPe's fee (the customer's booking fee you collect, plus the partner fee per job, currently ₹19; first job free) is taken from your prepaid credits after each job. Credits are prepaid for future jobs: they do not expire, stay in your partner wallet for later jobs, and are not refundable or transferable.",
          "Respect the home, family, women, children and elders. No alcohol, tobacco, photos of the family, or entering rooms not needed for the work."
        ]
      },
      {
        kind: "list",
        title: "Customer rules (DutyPe Services)",
        items: [
          "Keep ready what the booking lists (for example broom and mop for house sweeping, a ladder, water and power) and keep an adult at home.",
          "Give the start code only when the partner reaches. Pay the partner the amount shown in the app after the work.",
          "Report a problem within 7 days for free re-work. Booking fees and offers follow the in-app terms; coupons can be used once per customer and cannot be combined.",
          "Treat partners with respect and keep them safe while working in your home."
        ]
      },
      {
        kind: "list",
        title: "Prohibited activity",
        items: [
          "Fake jobs or fake applications.",
          "Harassment, abuse, or intimidation.",
          "Charging workers for access to jobs.",
          "Spam, bots, or referral fraud.",
          "Multiple fraudulent accounts or misrepresentation.",
          "Theft, damage, violence, threats, or sexual harassment of any user.",
          "Coming to work drunk, overcharging, fake bills, or using another user's phone, address or photos for anything other than the job."
        ],
        tone: "warning"
      },
      {
        kind: "list",
        title: "Misuse, abuse and police action",
        intro: "Misuse of DutyPe can be a crime. When it happens:",
        items: [
          "We can warn, suspend or permanently block the account at once, without refund of fees or credits linked to the misuse, and block the phone number and device from joining again.",
          "We report crimes to the police and help the victim file a complaint (FIR). This includes theft, cheating and fraud, fake identity, criminal intimidation, assault, and sexual harassment under the Bharatiya Nyaya Sanhita, 2023, and cyber offences such as identity theft and cheating by personation under the Information Technology Act, 2000.",
          "Employers who use child labour or bonded labour, or do not pay wages, can be reported to the police and the Labour Department under the Child and Adolescent Labour (Prohibition and Regulation) Act, 1986, the Bonded Labour System (Abolition) Act, 1976, and the Code on Wages, 2019.",
          "We keep records of accounts, posts, applications, calls started from the app, bookings, payments and chats, and give them to the police or courts when the law asks or when someone's safety is at risk.",
          "We may recover losses caused by the misuse (for example fees or rewards gained by fraud).",
          "In an emergency call 112. Women helpline 181. Child helpline 1098. Cyber fraud 1930. Report a user in the app or write to us."
        ],
        tone: "warning"
      },
      {
        kind: "list",
        title: "Limitation of liability",
        items: [
          "DutyPe is a platform and is not responsible for the acts of workers, employers, partners or customers, but we verify users, act on reports, and help both sides resolve problems.",
          "Our total liability for any claim is limited to the fees you paid DutyPe for the job or booking in question, except where the law does not allow this limit."
        ]
      },
      {
        kind: "list",
        title: "Referral and compliance notes",
        items: [
          "Referral rewards are promotional credits that may be withdrawn after verification.",
          "Fraudulent referrals can lead to suspension and forfeiture of rewards.",
          "Referral earnings may be taxable under Indian law.",
          "KYC and PAN requirements may apply depending on annual withdrawal volume."
        ]
      },
      {
        kind: "list",
        title: "Referral program details",
        intro: "DutyPe offers a referral rewards program subject to the following terms:",
        items: [
          "All registered users can participate in the referral program.",
          "Reward: Rs 25 per successful referral when the referred user completes their profile.",
          "Milestone bonuses: Additional rewards at 5, 10, 15, 25, and 50 successful referrals.",
          "Minimum Rs 50 required for withdrawal.",
          "Withdrawals are processed within 3 to 5 business days.",
          "This is a legitimate referral program. You earn rewards for referring new users, not for recruiting people to recruit others.",
          "Referral rewards are promotional credits that can be withdrawn as cash after verification.",
          "All referrals are subject to verification to prevent fraud.",
          "DutyPe reserves the right to modify, suspend, or terminate the referral program at any time."
        ]
      },
      {
        kind: "list",
        title: "Prohibited referral activities",
        items: [
          "Creating fake accounts to claim referral rewards.",
          "Using automated tools or bots to generate referrals.",
          "Spamming or unsolicited mass messaging.",
          "Misrepresenting the referral program or DutyPe services.",
          "Any fraudulent activity will result in immediate account suspension and forfeiture of all rewards."
        ],
        tone: "warning"
      },
      {
        kind: "list",
        title: "Tax compliance and RBI guidelines",
        intro: "Referral rewards are considered taxable income under Indian tax laws.",
        items: [
          "Users are solely responsible for reporting and paying taxes on referral earnings.",
          "KYC verification required for withdrawals exceeding Rs 10,000 per year.",
          "PAN card details required for withdrawals exceeding Rs 50,000 per year.",
          "Tax Deducted at Source (TDS) may be applicable as per Indian Income Tax Act.",
          "All payment transactions comply with Reserve Bank of India (RBI) guidelines.",
          "TDS deductions will be reflected in your Form 26AS for tax filing."
        ]
      },
      {
        kind: "table",
        title: "Withdrawal limits and verification tiers",
        columns: ["Tier", "Requirement"],
        rows: [
          ["Up to Rs 10,000 per year", "Basic verification (phone number, email)"],
          ["Rs 10,001 to Rs 50,000 per year", "KYC verification required (Aadhaar or Voter ID)"],
          ["Above Rs 50,000 per year", "PAN card mandatory plus full KYC"],
          ["Maximum withdrawal", "Rs 1,000 per day"]
        ]
      },
      {
        kind: "copy",
        title: "Governing law",
        paragraphs: [
          "These terms are governed by the laws of India. Any disputes will be resolved in the courts of Hyderabad, Telangana."
        ]
      },
      {
        kind: "copy",
        title: "Terms updates",
        paragraphs: [
          "Last updated: October 3, 2026. These terms may be updated from time to time. Continued use of DutyPe after changes constitutes acceptance."
        ],
        tone: "neutral"
      }
    ],
    ctaTitle: "Questions about the terms",
    ctaCopy: `Reach ${SUPPORT_EMAIL} for legal or policy questions.`,
    ctaHref: `mailto:${SUPPORT_EMAIL}`,
    ctaLabel: "Contact DutyPe"
  },
  safety: {
    slug: "safety",
    title: "Safety and Security",
    description:
      "Stay alert for fake jobs, never pay for a role, and use DutyPe's trust signals and reporting tools to stay safe.",
    eyebrow: "Safety",
    intro:
      "Worker safety is at the heart of DutyPe. Follow these guidelines to protect yourself from fake jobs, scams, and unsafe situations.",
    highlights: [
      "Never pay for jobs.",
      "Verify before you go.",
      "Report suspicious activity quickly."
    ],
    blocks: [
      {
        kind: "copy",
        title: "DutyPe safety promise",
        paragraphs: [
          "We are committed to a safer marketplace for workers and employers. Suspicious posts, scams, and abusive behavior should be reported immediately."
        ],
        tone: "highlight"
      },
      {
        kind: "copy",
        title: "Most important rule",
        paragraphs: [
          "Legitimate employers should never ask workers to pay registration fees, security deposits, or other charges to get a job."
        ],
        tone: "warning"
      },
      {
        kind: "list",
        title: "Before you meet anyone",
        items: [
          "Research the company and job location.",
          "Share the job details and meeting location with someone you trust.",
          "Prefer first meetings in public places.",
          "Leave if anything feels wrong or rushed."
        ]
      },
      {
        kind: "list",
        title: "Red flags",
        items: [
          "Unusually high pay for vague work.",
          "Pressure to decide immediately.",
          "Requests for money or documents before hiring.",
          "Refusal to share company details.",
          "Communication only through private messaging with no clear company identity.",
          "Requests for personal documents before hiring.",
          "Interview location is a private residence.",
          "Communication only through personal WhatsApp."
        ],
        tone: "warning"
      },
      {
        kind: "list",
        title: "How DutyPe helps",
        items: [
          "Verified employer and trust signals.",
          "In-app reporting tools.",
          "AI and rules-based scam detection.",
          "In-app chat and application history.",
          "Fast review of suspicious activity."
        ]
      },
      {
        kind: "contact",
        title: "Emergency contacts",
        items: [
          {
            label: "Police",
            value: "100",
            note: "For immediate safety situations."
          },
          {
            label: "Women helpline",
            value: "1091",
            note: "National Commission for Women helpline."
          },
          {
            label: "Cyber crime",
            value: "1930",
            note: "National Cyber Crime helpline."
          },
          {
            label: "DutyPe support",
            value: SUPPORT_EMAIL,
            note: "Report issues by email or using the in-app report flow.",
            href: `mailto:${SUPPORT_EMAIL}`
          }
        ]
      },
      {
        kind: "list",
        title: "Data security",
        items: [
          "All data is encrypted in transit and at rest.",
          "We use secure cloud infrastructure through Google Cloud.",
          "Regular security audits and updates.",
          "Your personal data is never sold to third parties.",
          "You can delete your account and data anytime."
        ]
      },
      {
        kind: "list",
        title: "Community guidelines",
        items: [
          "Treat everyone with respect.",
          "Be honest in your profile and communications.",
          "Honor your commitments.",
          "Report violations to keep the community safe.",
          "Help others by sharing your experiences."
        ]
      }
    ],
    ctaTitle: "Need to report abuse",
    ctaCopy: `Email ${SUPPORT_EMAIL} or use the in-app report flow when something looks unsafe.`,
    ctaHref: `mailto:${SUPPORT_EMAIL}`,
    ctaLabel: "Report an issue"
  },
  refund: {
    slug: "refund",
    title: "Refund and Cancellation Policy",
    description:
      "Workers use DutyPe for free. Employer subscription refunds, cancellations, and processing timelines are summarized here.",
    eyebrow: "Legal",
    intro:
      "DutyPe is free for workers. Refund and cancellation rules mainly apply to employer-side purchases and subscription plans.",
    highlights: [
      "Workers never pay to find jobs.",
      "Unused purchases requested quickly may be refunded.",
      "Subscription cancellation is supported from the app."
    ],
    blocks: [
      {
        kind: "copy",
        title: "Free for workers",
        paragraphs: [
          "DutyPe is 100 percent free for job seekers. No worker should ever need to pay to browse or apply for jobs."
        ],
        tone: "highlight"
      },
      {
        kind: "table",
        title: "Refund eligibility",
        columns: ["Situation", "Refund"],
        rows: [
          ["Request within 24 hours of purchase and unused", "Full refund"],
          ["Technical issue prevented service usage", "Full or partial refund"],
          ["Duplicate payment", "Full refund of duplicate charge"],
          ["Service actively used for more than 7 days", "No refund"],
          ["Account terminated for policy violation", "No refund"]
        ]
      },
      {
        kind: "list",
        title: "How to request a refund",
        items: [
          "Open the DutyPe app and use Settings to Contact Us.",
          `Or email ${SUPPORT_EMAIL}.`,
          "Include the registered phone number and payment details.",
          "Describe the issue clearly to speed up review."
        ]
      },
      {
        kind: "list",
        title: "Processing timeline",
        items: [
          "Refund requests are usually reviewed within 3 to 5 business days.",
          "Approved refunds are processed within 7 to 10 business days.",
          "Refunds go back to the original payment method.",
          "Bank processing can add extra delay."
        ]
      },
      {
        kind: "list",
        title: "Subscription cancellation",
        items: [
          "You can cancel your subscription anytime from the app.",
          "Cancellation takes effect at the end of the current billing period.",
          "You retain access until the subscription expires.",
          "No partial refunds for unused days in the current period."
        ]
      },
      {
        kind: "list",
        title: "Auto-renewal",
        items: [
          "Subscriptions auto-renew unless cancelled.",
          "You will receive a reminder before renewal.",
          "Cancel at least 24 hours before renewal to avoid charges."
        ]
      }
    ],
    ctaTitle: "Refund support",
    ctaCopy: `Send refund or billing questions to ${SUPPORT_EMAIL}.`,
    ctaHref: `mailto:${SUPPORT_EMAIL}`,
    ctaLabel: "Email billing support"
  },
  contact: {
    slug: "contact",
    title: "Contact DutyPe",
    description:
      "Reach DutyPe for support, privacy issues, abuse reports, refunds, legal questions, and product feedback.",
    eyebrow: "Support",
    intro:
      "Choose the right contact path so your queries get resolved faster. For the quickest response, use the in-app support option.",
    highlights: [
      "General support and abuse reports use the main support inbox.",
      "Feedback can go to a separate email path.",
      "In-app support should remain the fastest option."
    ],
    blocks: [
      {
        kind: "contact",
        title: "Contact channels",
        items: [
          {
            label: "General support",
            value: SUPPORT_EMAIL,
            note: "Questions about jobs, accounts, and troubleshooting.",
            href: `mailto:${SUPPORT_EMAIL}`
          },
          {
            label: "Privacy concerns",
            value: SUPPORT_EMAIL,
            note: "Account deletion, data access, and privacy questions.",
            href: `mailto:${SUPPORT_EMAIL}`
          },
          {
            label: "Refunds and billing",
            value: SUPPORT_EMAIL,
            note: "Payment issues, cancellations, and employer billing.",
            href: `mailto:${SUPPORT_EMAIL}`
          },
          {
            label: "Legal",
            value: SUPPORT_EMAIL,
            note: "Legal inquiries and compliance.",
            href: `mailto:${SUPPORT_EMAIL}`
          },
          {
            label: "Report abuse",
            value: SUPPORT_EMAIL,
            note: "Report fake jobs, scams, or harassment.",
            href: `mailto:${SUPPORT_EMAIL}`
          },
          {
            label: "Feedback",
            value: FEEDBACK_EMAIL,
            note: "Product ideas, complaints, and usability feedback.",
            href: `mailto:${FEEDBACK_EMAIL}`
          }
        ]
      },
      {
        kind: "copy",
        title: "Response time",
        paragraphs: [
          "Support usually responds within 24 to 48 hours on business days."
        ]
      },
      {
        kind: "copy",
        title: "In-app support",
        paragraphs: [
          "For the fastest path, workers and employers should use the app support entry point in Settings."
        ]
      },
      {
        kind: "copy",
        title: "Business address",
        paragraphs: [
          "DutyPe, Hyderabad, Telangana, India — 500001."
        ]
      }
    ],
    ctaTitle: "Open the app for support",
    ctaCopy: "Use the in-app support path when you need quicker account-specific help.",
    ctaHref: PLAY_STORE_URL,
    ctaLabel: "Open DutyPe app"
  },
  faq: {
    slug: "faq",
    title: "Frequently Asked Questions",
    description:
      "Answers for workers, employers, privacy, payments, and platform safety on DutyPe.",
    eyebrow: "Support",
    intro:
      "Answers to the most common questions from workers, employers, and users about DutyPe, jobs, payments, and safety.",
    highlights: [
      "DutyPe is free for workers.",
      "Workers should never pay for jobs.",
      "Employers can manage jobs and applicants from the app."
    ],
    blocks: [
      {
        kind: "faq",
        title: "Daily wage & same-day pay work",
        items: [
          {
            question: "How to find daily wage work?",
            answer:
              "Daily wage work can be found by directly connecting with local businesses, contractors, and retail shops looking for same-day labor. DutyPe eliminates the hassle of waiting at labor addas or dealing with middlemen by listing verified, daily-wage openings within 5 to 10 km of your location with upfront pay rates. Download the DutyPe app on the Google Play Store today to browse active daily wage jobs and start working near your home."
          },
          {
            question: "How to work for daily pay?",
            answer:
              "Working for daily pay involves taking on short-term gigs, loading/unloading shifts, or helper tasks where wages are disbursed at the end of each completed shift. DutyPe connects you directly to verified local employers and warehouse hubs who guarantee instant, same-day payouts directly via cash or UPI. Download the DutyPe app on the Google Play Store now to apply for daily-paying roles and secure your earnings today."
          },
          {
            question: "How to find gig work near me?",
            answer:
              "The quickest way to find gig work near you is to look for hyperlocal opportunities in delivery, loading, retail assistance, or event setups that match your current skills. DutyPe uses smart GPS-based matching to instantly show you verified on-demand shifts and gig tasks right in your neighborhood. Download the DutyPe app on the Google Play Store to unlock flexible local gigs and start earning on your own schedule."
          },
          {
            question: "Where can I find daily-paying shifts?",
            answer:
              "Daily-paying shifts are commonly available across logistics hubs, distribution centers, supermarkets, and construction projects. DutyPe aggregates all verified daily-paying shifts in your area into a single live feed, allowing you to view transparent wages, shift timings, and employer details upfront. Download the DutyPe app from the Google Play Store now to claim your first daily-paying shift today."
          },
          {
            question: "Do part-time jobs offer daily payouts?",
            answer:
              "Yes, many part-time roles—especially in warehouse inventory handling, shop assistance, delivery, and event management—offer same-day or end-of-shift payouts. DutyPe specifically tags all part-time listings that offer daily payouts so you know exactly when and how much you will be paid before accepting a shift. Download the DutyPe app on the Google Play Store now to discover part-time jobs with guaranteed daily pay."
          }
        ]
      },
      {
        kind: "faq",
        title: "Warehouse, helper & instant placement",
        items: [
          {
            question: "How can warehouse workers find same-day placement jobs in their area?",
            answer:
              "Finding same-day warehouse placement usually requires contacting multiple staffing agencies or visiting distant industrial zones in person. With DutyPe, warehouse workers can instantly discover verified packing, sorting, and loading shifts near them, skip lengthy paperwork, and get placed on the same day. Download the DutyPe app on the Google Play Store today to secure same-day warehouse shifts near you."
          },
          {
            question: "How to find helpers or temporary workers near me?",
            answer:
              "Finding reliable temporary workers or helpers is fastest when you post immediate requirements to a hyper-local network of active daily laborers. DutyPe enables shop owners, warehouse supervisors, and event managers to post open requirements in under 60 seconds and hire background-verified helpers with zero commissions. Download the DutyPe app from Google Play or post your requirement today to get matched with skilled local helpers within minutes."
          },
          {
            question: "How to apply at Pepu Ahmedabad (or local warehousing hubs)?",
            answer:
              "Applying for shifts at prominent warehousing clusters like Pepu in Ahmedabad or major distribution hubs typically requires direct recruiter links or on-site supervisor contacts. DutyPe partners with logistics employers and warehousing networks across major hubs to list instant entry-level helper, sorting, and packing shifts with zero brokerage fees. Download the DutyPe app on the Google Play Store now to view open warehouse hub shifts in Ahmedabad and get hired immediately."
          },
          {
            question: "How to apply for warehouse helper jobs instantly?",
            answer:
              "To apply for warehouse helper jobs instantly without resume screenings or third-party recruiters, you need a direct-contact mobile hiring platform. DutyPe lets you apply for verified warehouse helper, loader, and inventory shifts with a single tap, connecting you directly with warehouse supervisors via call or WhatsApp. Download the DutyPe app on the Google Play Store today to apply and start your warehouse job without delay."
          },
          {
            question: "How to get matched with local employers looking for immediate daily staff?",
            answer:
              "Getting matched with employers who need immediate daily staff requires a real-time platform that pairs active local job seekers with urgent hiring requests. DutyPe’s location-based matching algorithm connects you instantly with nearby shops, warehouses, and contractors actively hiring for daily shifts right now. Download the DutyPe app on Google Play today and turn on availability to start receiving immediate daily job offers."
          }
        ]
      },
      {
        kind: "faq",
        title: "For workers",
        items: [
          {
            question: "Is DutyPe free for workers?",
            answer:
              "Yes. DutyPe is intended to be 100 percent free for job seekers."
          },
          {
            question: "How do I apply for a job?",
            answer:
              "Browse nearby jobs, open a role, and apply through the app so your profile is shared with the employer."
          },
          {
            question: "Should I ever pay to get a job?",
            answer:
              "No. If someone asks you for money, treat it as suspicious and report it."
          },
          {
            question: "Can I apply to multiple jobs?",
            answer: "Yes. Workers can apply to multiple jobs without a fixed limit."
          },
          {
            question: "How do I know if my application was seen?",
            answer:
              "Go to the My Jobs tab to see all your applications and their status including Pending, Under Review, and Accepted."
          },
          {
            question: "How do I withdraw my application?",
            answer:
              "Go to My Jobs, find your application, and tap Withdraw. You can withdraw anytime before being hired."
          },
          {
            question: "How do I report a suspicious job?",
            answer:
              "Open the job listing, tap the Report button, select a reason, and submit. We review all reports within 24 hours."
          },
          {
            question: "Can I change my phone number?",
            answer:
              `Contact support at ${SUPPORT_EMAIL} to change your registered phone number.`
          }
        ]
      },
      {
        kind: "faq",
        title: "For employers",
        items: [
          {
            question: "How do I post a job?",
            answer:
              "Sign in as an employer, complete the profile, and use the Post Job flow in the app."
          },
          {
            question: "Is posting free?",
            answer:
              "Basic posting may be free, while premium visibility or advanced access can depend on subscriptions."
          },
          {
            question: "How do I contact applicants?",
            answer:
              "Use the employer dashboard to review applications and contact workers through in-app chat or call features."
          },
          {
            question: "Can I edit my job after posting?",
            answer:
              "Yes. You can edit job details anytime from your job management screen."
          },
          {
            question: "How do I mark a position as filled?",
            answer:
              "Go to your job listing and tap Mark as Filled. This will stop new applications."
          }
        ]
      },
      {
        kind: "faq",
        title: "Privacy and billing",
        items: [
          {
            question: "How do I delete my account?",
            answer:
              "Use account settings or contact support for deletion and privacy requests."
          },
          {
            question: "How do refunds work?",
            answer:
              "Refund eligibility depends on timing, usage, and billing status. See the refund policy for details."
          },
          {
            question: "What payment methods are accepted?",
            answer:
              "We accept UPI, credit and debit cards, net banking, and wallets through Razorpay."
          },
          {
            question: "How do I cancel my subscription?",
            answer:
              "Go to Settings, then Subscription, then Cancel. Your access continues until the end of the billing period."
          },
          {
            question: "How do I get a refund?",
            answer:
              `Email ${SUPPORT_EMAIL} within 24 hours of purchase. See our Refund Policy for full details.`
          }
        ]
      }
    ],
    ctaTitle: "Still need help",
    ctaCopy: `Reach ${SUPPORT_EMAIL} if your question is not covered here.`,
    ctaHref: "/contact",
    ctaLabel: "Contact DutyPe"
  }
};

function titleCaseFromSlug(value: string) {
  return value
    .split("-")
    .filter(Boolean)
    .map((part) => cityNames[part] ?? part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function normalizeCity(citySlug: string) {
  return cityNames[citySlug] ?? titleCaseFromSlug(citySlug);
}

function getCategorySlug(slug: string) {
  const keys = Object.keys(categoryDetails).sort((left, right) => right.length - left.length);
  for (const key of keys) {
    const prefix = `${key}-jobs`;
    if (slug === prefix) {
      return { category: key, city: null as string | null };
    }
    if (slug.startsWith(`${prefix}-`)) {
      const city = slug.slice(prefix.length + 1);
      if (!Object.hasOwn(cityNames, city)) return null;
      return {
        category: key,
        city
      };
    }
  }
  return null;
}

function generateCityJobsPage(slug: string): LegacyPageDescriptor {
  const citySlug = slug.replace(/^jobs-in-/, "");
  const city = normalizeCity(citySlug);

  return {
    slug,
    title: `Jobs in ${city}`,
    city,
    description: `Find local jobs in ${city} including delivery, driver, maid, helper, warehouse, and part-time roles with DutyPe.`,
    eyebrow: "City landing page",
    intro:
      `Browse local work in ${city} across delivery, driving, housekeeping, cooking, helper, security, and warehouse roles. Apply directly through DutyPe for free.`,
    highlights: [
      `${city} workers want nearby roles with clear pay and clear location.`,
      "Hyperlocal search, safe contact, and trust cues matter more than generic job boards.",
      "Open the app for live listings and application status."
    ],
    blocks: [
      {
        kind: "list",
        title: `Popular roles in ${city}`,
        items: [
          `Delivery jobs in ${city}`,
          `Driver jobs in ${city}`,
          `Maid and cleaning jobs in ${city}`,
          `Cook and helper jobs in ${city}`,
          `Warehouse and part-time jobs in ${city}`
        ]
      },
      {
        kind: "list",
        title: `Why workers choose DutyPe in ${city}`,
        items: [
          "Nearby jobs instead of broad nationwide listings.",
          "Direct worker-employer connection without middlemen.",
          "Safety messaging around fake jobs and fee scams.",
          "Fast app-based application flow and status tracking."
        ]
      },
      {
        kind: "list",
        title: "Typical pay ranges",
        items: [
          "Entry support roles often start near Rs 10,000 to Rs 14,000 per month.",
          "Delivery and driving roles can move into higher monthly totals with incentives.",
          "Part-time and daily-wage roles vary based on shift length and area."
        ]
      }
    ],
    ctaTitle: `Open live jobs in ${city}`,
    ctaCopy: "The app is the live source for current openings, trust signals, and application actions.",
    ctaHref: PLAY_STORE_URL,
    ctaLabel: "Find jobs in the app"
  };
}

function generateJobsNearMePage(): LegacyPageDescriptor {
  return {
    slug: "jobs-near-me",
    title: "Jobs Near Me",
    description:
      "Find nearby jobs across delivery, housekeeping, driving, warehouse, and part-time work with DutyPe.",
    eyebrow: "Discovery",
    intro:
      "Find local jobs across delivery, driving, housekeeping, cooking, security, warehouse, and part-time roles near your location. DutyPe connects you with verified employers instantly.",
    highlights: [
      "Nearby roles reduce commute friction.",
      "Workers need clear pay, location, and trust cues.",
      "100 percent free for job seekers."
    ],
    blocks: [
      {
        kind: "table",
        title: "Jobs near me by category",
        intro: "Find the right job type near your location with salary ranges and common roles.",
        columns: ["Category", "Salary range and common roles"],
        rows: [
          ["Driver jobs", "Rs 15,000 to Rs 35,000 per month — Delivery driver, personal driver, cab driver, truck driver, auto driver, night driver"],
          ["Maid jobs", "Rs 8,000 to Rs 25,000 per month — House maid, part-time maid, full-time maid, live-in maid, babysitter, elderly care"],
          ["Delivery jobs", "Rs 12,000 to Rs 30,000 per month plus incentives — Food delivery, package delivery, courier, bike delivery, grocery delivery, medicine delivery"],
          ["Cook jobs", "Rs 10,000 to Rs 40,000 per month — Home cook, restaurant cook, part-time cook, tiffin service, chef, catering"],
          ["Helper jobs", "Rs 8,000 to Rs 20,000 per month — Office helper, shop helper, construction helper, general helper, kitchen helper, warehouse helper"],
          ["Security jobs", "Rs 12,000 to Rs 25,000 per month — Security guard, night security, watchman, building security, bouncer, CCTV operator"],
          ["Cleaner jobs", "Rs 8,000 to Rs 18,000 per month — Office cleaner, hospital cleaner, hotel housekeeping, mall cleaner, school cleaner, deep cleaning"],
          ["Peon jobs", "Rs 10,000 to Rs 18,000 per month — Office peon, school peon, hospital peon, government peon, bank peon, court peon"],
          ["Warehouse jobs", "Rs 12,000 to Rs 25,000 per month — Warehouse worker, forklift operator, packing, loading, inventory, logistics"],
          ["Part-time jobs", "Rs 5,000 to Rs 20,000 per month — Evening jobs, weekend jobs, morning jobs, student jobs, freelance jobs, home-based jobs"],
          ["Daily wage jobs", "Rs 500 to Rs 1,500 per day — Construction labor, loading and unloading, agricultural, event staffing, painting, plumbing helper"],
          ["Retail jobs", "Rs 10,000 to Rs 25,000 per month — Sales associate, cashier, store keeper, supermarket, showroom, mall jobs"]
        ]
      },
      {
        kind: "list",
        title: "Why choose DutyPe",
        items: [
          "Instant job alerts — get notified immediately when jobs are posted near your location.",
          "One-tap apply — apply to multiple jobs in seconds without lengthy forms.",
          "Verified employers — all employers are verified for your safety and security.",
          "Daily wage jobs — find jobs with same-day payment options.",
          "Part-time and full-time — flexible job options that fit your schedule.",
          "No hidden fees — 100 percent free for job seekers, always.",
          "Direct contact — chat directly with employers and get hired faster.",
          "Location-based search — find jobs within 1 km, 5 km, or 10 km radius."
        ]
      },
      {
        kind: "list",
        title: "How to find jobs on DutyPe",
        intro: "Follow these steps to start finding jobs near you:",
        items: [
          "Download the DutyPe app from the Google Play Store.",
          "Create your profile — add your skills, experience, and location in 2 minutes.",
          "Enable location — allow location access to see jobs near you automatically.",
          "Browse jobs — see listings within 1 km, 5 km, or 10 km from your location.",
          "Apply instantly — one-tap apply to multiple jobs without filling forms repeatedly.",
          "Chat with employers — direct messaging with employers for faster hiring.",
          "Get hired — receive job offers and start working within 24 to 48 hours."
        ]
      },
      {
        kind: "list",
        title: "Popular job searches",
        items: [
          "Part time jobs near me for students",
          "Night shift jobs near me",
          "Work from home jobs near me",
          "Weekend jobs near me",
          "Jobs near me no experience required",
          "High paying jobs near me",
          "Immediate joining jobs near me",
          "Jobs near me for 12th pass",
          "Jobs near me for 10th pass",
          "Jobs near me for freshers",
          "Jobs near me with accommodation",
          "Jobs near me with food provided",
          "Jobs near me hiring immediately",
          "Jobs near me same day payment",
          "Jobs near me for women"
        ]
      },
      {
        kind: "list",
        title: "Browse jobs by city",
        items: [
          "Jobs in Hyderabad",
          "Jobs in Bangalore",
          "Jobs in Mumbai",
          "Jobs in Delhi",
          "Jobs in Vijayawada",
          "Jobs in Tirupati",
          "Jobs in Warangal",
          "Jobs in Guntur"
        ]
      },
      {
        kind: "faq",
        title: "Jobs near me FAQ",
        items: [
          {
            question: "How do I find jobs near me?",
            answer: "Download the DutyPe app, enable location, and browse jobs within your preferred radius."
          },
          {
            question: "Are there jobs near me for freshers?",
            answer: "Yes. Many employers on DutyPe hire freshers for delivery, helper, cleaner, and daily wage roles."
          },
          {
            question: "Can I find part-time jobs near me?",
            answer: "Yes. DutyPe lists many part-time, evening, weekend, and flexible-shift jobs across cities."
          },
          {
            question: "Do I need experience to apply?",
            answer: "Many openings do not require prior experience. Look for roles tagged entry-level or no-experience."
          },
          {
            question: "Is DutyPe available in my city?",
            answer: "DutyPe is growing across Indian cities. Enable your location to see available jobs nearby."
          },
          {
            question: "How fast can I get hired?",
            answer: "Many employers review applications within 24 to 48 hours. Some daily-wage jobs hire on the same day."
          }
        ]
      }
    ],
    ctaTitle: "See live nearby jobs",
    ctaCopy: "Download DutyPe and find verified jobs near your location today.",
    ctaHref: PLAY_STORE_URL,
    ctaLabel: "Find jobs in the app"
  };
}

function generateCategoryPage(
  slug: string,
  category: string,
  city: string | null
): LegacyPageDescriptor {
  const details = categoryDetails[category];
  const cityLabel = city ? normalizeCity(city) : null;
  const title = cityLabel ? `${details.label} in ${cityLabel}` : details.label;

  return {
    slug,
    title,
    category: { slug: category, city: cityLabel, salary: details.salary },
    description: cityLabel
      ? `Find ${details.shortLabel.toLowerCase()} openings in ${cityLabel} with DutyPe.`
      : `Find ${details.shortLabel.toLowerCase()} openings near you with DutyPe.`,
    eyebrow: cityLabel ? "Category and city page" : "Category page",
    intro: cityLabel
      ? `${details.intro} Find the latest ${details.shortLabel.toLowerCase()} openings in ${cityLabel} and apply directly through DutyPe.`
      : `${details.intro} Browse verified openings and apply directly through DutyPe for free.`,
    highlights: [
      details.salary,
      "No recruitment fees for workers.",
      "Pay, hours, and availability vary by employer."
    ],
    blocks: [
      {
        kind: "list",
        title: "Common roles",
        items: details.roles
      },
      {
        kind: "list",
        title: "What to check before applying",
        items: [
          "Exact area and travel distance.",
          "Shift timing and weekly off details.",
          "Whether pay is monthly, daily, or incentive-based.",
          "Employer credibility and communication quality."
        ]
      }
    ],
    ctaTitle: "Current openings",
    ctaCopy: "Availability and pay are set by each employer.",
    ctaHref: PLAY_STORE_URL,
    ctaLabel: "Find jobs in the app"
  };
}

export function resolveLegacyPage(slug: string): LegacyPageDescriptor | null {
  if (Object.hasOwn(staticPages, slug)) {
    return staticPages[slug];
  }

  if (slug === "jobs-near-me") {
    return generateJobsNearMePage();
  }

  if (slug.startsWith("jobs-in-")) {
    return Object.hasOwn(cityNames, slug.slice("jobs-in-".length)) ? generateCityJobsPage(slug) : null;
  }

  const categoryMatch = getCategorySlug(slug);
  if (categoryMatch) {
    return generateCategoryPage(slug, categoryMatch.category, categoryMatch.city);
  }

  return null;
}

export function getKnownLegacySlugs() {
  const citySlugs = Object.keys(cityNames).map((city) => `jobs-in-${city}`);
  const categorySlugs = Object.keys(categoryDetails).flatMap((category) => {
    const prefix = `${category}-jobs`;
    return [prefix, ...Object.keys(cityNames).map((city) => `${prefix}-${city}`)];
  });

  return Array.from(
    new Set([...Object.keys(staticPages), "jobs-near-me", ...citySlugs, ...categorySlugs])
  ).sort();
}

export function getPublicPageMetadata(slug: string): Metadata {
  const page = resolveLegacyPage(slug);
  if (!page) return {};
  const isThinJobWall = Boolean(page.city || page.category || slug === "jobs-near-me");
  const indexable = !isThinJobWall && getKnownLegacySlugs().includes(slug);
  const url = `${SITE_URL}/${slug}`;

  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: url },
    robots: { index: indexable, follow: true },
    openGraph: { title: page.title, description: page.description, url, type: "website", siteName: siteMeta.name },
    twitter: { card: "summary", title: page.title, description: page.description }
  };
}

export function getPublicPageStructuredData(slug: string) {
  const page = resolveLegacyPage(slug);
  if (!page) return null;

  const url = `${SITE_URL}/${slug}`;
  const city = page.city || page.category?.city;

  const faqBlocks = page.blocks.filter((b): b is Extract<LegacyPageBlock, { kind: "faq" }> => b.kind === "faq");
  const hasFaq = faqBlocks.length > 0;

  if (!page.city && !page.category && slug !== "jobs-near-me" && !hasFaq) return null;

  const breadcrumbs = [
    { name: siteMeta.name, item: SITE_URL },
    { name: "Jobs", item: `${SITE_URL}/jobs` },
    ...(page.category?.city ? [{ name: `Jobs in ${city}`, item: `${SITE_URL}/jobs-in-${city!.toLowerCase()}` }] : []),
    { name: page.title, item: url }
  ];

  const graphNodes: any[] = [
    {
      "@type": "CollectionPage",
      "@id": url,
      url,
      name: page.title,
      description: page.description,
      inLanguage: "en-IN",
      isPartOf: { "@type": "WebSite", name: siteMeta.name, url: SITE_URL },
      ...(city ? { spatialCoverage: { "@type": "Place", name: city, address: { "@type": "PostalAddress", addressLocality: city, addressCountry: "IN" } } } : {})
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((crumb, index) => ({ "@type": "ListItem", position: index + 1, ...crumb }))
    }
  ];

  if (hasFaq) {
    const faqEntities = faqBlocks.flatMap((group) =>
      group.items.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer
        }
      }))
    );
    graphNodes.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      url,
      name: page.title,
      description: page.description,
      isPartOf: { "@type": "WebSite", name: siteMeta.name, url: SITE_URL },
      mainEntity: faqEntities
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graphNodes
  };
}

export function buildDeepLinkBundle(kind: DeepLinkKind, entityId?: string) {
  const normalizedId = entityId?.trim();
  const appScheme =
    kind === "home"
      ? "dutype://home"
      : normalizedId
        ? `dutype://${kind}/${normalizedId}`
        : `dutype://${kind}`;

  const intentPath =
    kind === "home"
      ? "home"
      : normalizedId
        ? `${kind}/${normalizedId}`
        : kind;

  const androidIntent = `intent://${intentPath}#Intent;scheme=dutype;package=com.dutype.app;S.browser_fallback_url=${encodeURIComponent(
    PLAY_STORE_URL
  )};end`;

  return {
    appScheme,
    androidIntent,
    playStoreUrl: PLAY_STORE_URL,
    appStoreUrl: APP_STORE_URL
  };
}

export function getPublicJobRouteData(jobId: string): PublicJobRouteData {
  const normalized = titleCaseFromSlug(jobId);
  return {
    id: jobId,
    title: normalized,
    company: "DutyPe partner employer",
    location: "Local route, exact area inside the app",
    salary: "Pay details available in live listing",
    shift: "Shift details available in live listing",
    summary:
      "Open the DutyPe app to view the full job, employer trust signals, and application actions.",
    trustSignals: [
      "Clear location and pay should be visible before applying.",
      "Workers should never pay to get access to a job.",
      "Live listing status belongs in the app, not in stale static HTML."
    ],
    features: [
      "One-tap app handoff",
      "Nearby job discovery",
      "Employer trust and reporting signals"
    ]
  };
}

export function getPublicWorkerRouteData(workerId: string): PublicWorkerRouteData {
  const normalized = titleCaseFromSlug(workerId);
  return {
    id: workerId,
    name: normalized,
    role: "Worker profile",
    city: "Location shared safely inside the app",
    summary:
      "Open the DutyPe app to view verified profile details, ratings, and hiring actions.",
    trustSignals: [
      "Keep personal contact details inside the app.",
      "Public routes should show trust signals, not sensitive fields.",
      "Hiring actions should stay inside the product flow."
    ],
    features: [
      "Verified profiles",
      "Ratings and reviews",
      "Safer direct contact"
    ]
  };
}

export function getPublicEmployerRouteData(employerId: string): PublicEmployerRouteData {
  const normalized = titleCaseFromSlug(employerId);
  return {
    id: employerId,
    company: normalized,
    industry: "Local hiring business",
    city: "City and job areas inside the app",
    summary:
      "Open the DutyPe app to see live jobs, trust signals, and employer-side actions.",
    trustSignals: [
      "Workers should be able to inspect employer credibility.",
      "Public employer pages should route cleanly into live job listings.",
      "Trust tier, response behavior, and active jobs matter more than static copy."
    ],
    features: [
      "Live openings",
      "Trust and response signals",
      "In-app hiring actions"
    ]
  };
}
