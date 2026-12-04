import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { INDIAN_STATES, type IndianRegion } from "@/lib/states";
import { getAllJobs, getStateCounts, SITE_URL } from "@/lib/jobs";
import { AdSlot } from "@/components/AdSlot";

export const metadata: Metadata = {
  title: "Govt Jobs By State (All 28 States & 8 UTs)",
  description:
    "Browse latest State Government job alerts across Telangana, Andhra Pradesh, Karnataka, Maharashtra, Tamil Nadu, Uttar Pradesh, Bihar, Delhi, Rajasthan, and all Indian States & UTs.",
  alternates: {
    canonical: `${SITE_URL}/states`
  }
};

const REGIONS: IndianRegion[] = [
  "National",
  "South",
  "North",
  "West",
  "East",
  "Central",
  "North-East",
  "UT"
];

export default function AllStatesPage() {
  const jobs = getAllJobs();
  const stateCounts = getStateCounts(jobs);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-300 rounded-lg overflow-hidden shadow-xs">
        <div className="bg-[#0A2540] text-white px-4 py-3 border-b-4 border-fja-red">
          <h1 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
            <MapPin className="w-5 h-5 text-amber-300" />
            <span>Government Jobs Across All Indian States &amp; Union Territories</span>
          </h1>
          <p className="text-xs text-blue-100 mt-1">
            Select your State or Union Territory to view active State PSC, Police, Health, Teaching, District Court,
            and Central PSU openings.
          </p>
        </div>

        <div className="p-4 space-y-6">
          {REGIONS.map((region) => {
            const regionStates = INDIAN_STATES.filter((s) => s.region === region);
            if (!regionStates.length) return null;

            return (
              <section key={region} className="space-y-2.5">
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#0A2540] border-b border-slate-200 pb-1">
                  {region === "National" ? "All India Central Boards" : region === "UT" ? "Union Territories" : `${region} India`}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {regionStates.map((st) => {
                    const count = stateCounts[st.slug] || 0;
                    return (
                      <Link
                        key={st.slug}
                        href={`/states/${st.slug}`}
                        className="flex items-center justify-between p-3 rounded-lg border border-slate-300 bg-slate-50 hover:bg-fja-yellow hover:border-amber-400 transition-colors"
                      >
                        <div>
                          <div className="font-bold text-sm text-[#0A2540]">{st.name}</div>
                          <div className="text-[11px] text-slate-600 font-medium">
                            {count > 0 ? `${count} active notification${count === 1 ? "" : "s"}` : "Browse state & All-India openings"}
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-fja-link">
                          <span>{st.code}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <AdSlot placement="multiplex" />
    </div>
  );
}
