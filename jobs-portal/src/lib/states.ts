export type IndianRegion =
  | "National"
  | "South"
  | "North"
  | "West"
  | "East"
  | "Central"
  | "North-East"
  | "UT";

export interface StateMeta {
  slug: string;
  name: string;
  code: string;
  region: IndianRegion;
  aliases?: string[];
}

export const INDIAN_STATES: StateMeta[] = [
  { slug: "all-india", name: "All India", code: "IN", region: "National", aliases: ["India", "Central"] },
  { slug: "telangana", name: "Telangana", code: "TS", region: "South", aliases: ["TS", "TG"] },
  { slug: "andhra-pradesh", name: "Andhra Pradesh", code: "AP", region: "South", aliases: ["AP"] },
  { slug: "karnataka", name: "Karnataka", code: "KA", region: "South", aliases: ["KA"] },
  { slug: "tamil-nadu", name: "Tamil Nadu", code: "TN", region: "South", aliases: ["TN"] },
  { slug: "kerala", name: "Kerala", code: "KL", region: "South", aliases: ["KL"] },
  { slug: "maharashtra", name: "Maharashtra", code: "MH", region: "West", aliases: ["MH"] },
  { slug: "gujarat", name: "Gujarat", code: "GJ", region: "West", aliases: ["GJ"] },
  { slug: "rajasthan", name: "Rajasthan", code: "RJ", region: "West", aliases: ["RJ"] },
  { slug: "goa", name: "Goa", code: "GA", region: "West", aliases: ["GA"] },
  { slug: "delhi", name: "Delhi", code: "DL", region: "UT", aliases: ["New Delhi", "NCT Delhi", "DL"] },
  { slug: "uttar-pradesh", name: "Uttar Pradesh", code: "UP", region: "North", aliases: ["UP"] },
  { slug: "bihar", name: "Bihar", code: "BR", region: "East", aliases: ["BR"] },
  { slug: "west-bengal", name: "West Bengal", code: "WB", region: "East", aliases: ["WB"] },
  { slug: "odisha", name: "Odisha", code: "OD", region: "East", aliases: ["Orissa", "OD", "OR"] },
  { slug: "jharkhand", name: "Jharkhand", code: "JH", region: "East", aliases: ["JH"] },
  { slug: "madhya-pradesh", name: "Madhya Pradesh", code: "MP", region: "Central", aliases: ["MP"] },
  { slug: "chhattisgarh", name: "Chhattisgarh", code: "CG", region: "Central", aliases: ["CG"] },
  { slug: "punjab", name: "Punjab", code: "PB", region: "North", aliases: ["PB"] },
  { slug: "haryana", name: "Haryana", code: "HR", region: "North", aliases: ["HR"] },
  { slug: "himachal-pradesh", name: "Himachal Pradesh", code: "HP", region: "North", aliases: ["HP"] },
  { slug: "uttarakhand", name: "Uttarakhand", code: "UK", region: "North", aliases: ["UK", "UA"] },
  { slug: "assam", name: "Assam", code: "AS", region: "North-East", aliases: ["AS"] },
  { slug: "arunachal-pradesh", name: "Arunachal Pradesh", code: "AR", region: "North-East" },
  { slug: "manipur", name: "Manipur", code: "MN", region: "North-East" },
  { slug: "meghalaya", name: "Meghalaya", code: "ML", region: "North-East" },
  { slug: "mizoram", name: "Mizoram", code: "MZ", region: "North-East" },
  { slug: "nagaland", name: "Nagaland", code: "NL", region: "North-East" },
  { slug: "sikkim", name: "Sikkim", code: "SK", region: "North-East" },
  { slug: "tripura", name: "Tripura", code: "TR", region: "North-East" },
  { slug: "jammu-and-kashmir", name: "Jammu and Kashmir", code: "JK", region: "UT", aliases: ["Jammu & Kashmir", "J&K"] },
  { slug: "ladakh", name: "Ladakh", code: "LA", region: "UT" },
  { slug: "chandigarh", name: "Chandigarh", code: "CH", region: "UT" },
  { slug: "puducherry", name: "Puducherry", code: "PY", region: "UT", aliases: ["Pondicherry"] },
  { slug: "andaman-and-nicobar", name: "Andaman and Nicobar Islands", code: "AN", region: "UT", aliases: ["Andaman & Nicobar"] },
  { slug: "dadra-and-nagar-haveli-and-daman-and-diu", name: "Dadra and Nagar Haveli and Daman and Diu", code: "DN", region: "UT" },
  { slug: "lakshadweep", name: "Lakshadweep", code: "LD", region: "UT" }
];

export function getStateBySlug(slug: string): StateMeta | undefined {
  return INDIAN_STATES.find((s) => s.slug === slug);
}

export function normalizeStateName(rawState: string | undefined): string {
  const clean = (rawState || "").trim();
  if (!clean) return "All India";
  const lower = clean.toLowerCase();
  const match = INDIAN_STATES.find(
    (s) =>
      s.name.toLowerCase() === lower ||
      s.slug === lower ||
      s.code.toLowerCase() === lower ||
      s.aliases?.some((a) => a.toLowerCase() === lower)
  );
  return match ? match.name : clean;
}

export function getStateSlug(stateName: string): string {
  const normalized = normalizeStateName(stateName);
  const found = INDIAN_STATES.find((s) => s.name === normalized);
  return found ? found.slug : "all-india";
}
