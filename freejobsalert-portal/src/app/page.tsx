import type { Metadata } from "next";
import Link from "next/link";
import {
  buildItemListJsonLd,
  CATEGORY_HUBS,
  getAllJobs,
  getStateCounts,
  getTrendingJobs,
  QUALIFICATION_HUBS,
  SITE_URL,
} from "@/lib/jobs";
import { JobsPortalClient } from "@/components/JobsPortalClient";

export const metadata: Metadata = {
  alternates: {
    canonical: `${SITE_URL}/`,
  },
};

export default function HomePage() {
  const jobs = getAllJobs();
  const trendingJobs = getTrendingJobs(9);
  const stateCounts = getStateCounts(jobs);

  const itemListLd = {
    "@context": "https://schema.org",
    ...buildItemListJsonLd("Free Job Alert 2026 – Latest Sarkari & Govt Jobs India", SITE_URL, jobs),
  };

  return (
    <div className="space-y-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }} />

      <section className="bg-white border border-slate-300 rounded-lg p-3.5 shadow-xs space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-base sm:text-lg font-extrabold text-[#0F2942]">
              Free Job Alert 2026 – Daily Govt, Sarkari, SSC, Railway &amp; Bank Notifications
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Fastest verified FreeJobAlert India updates ({jobs.length} active notifications) across Central &amp; State
              PSCs with direct Apply Online &amp; Notification PDF links.
            </p>
          </div>
          <span className="self-start text-[11px] font-extrabold bg-emerald-50 text-[#059669] border border-emerald-200 px-2.5 py-1 rounded-full shrink-0">
            Updated Daily · 0% Fee
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 text-[11.5px] pt-1">
          {CATEGORY_HUBS.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className="px-2.5 py-1 rounded bg-slate-100 hover:bg-blue-50 text-[#1D4ED8] font-bold"
            >
              {c.label}
            </Link>
          ))}
          {QUALIFICATION_HUBS.map((q) => (
            <Link
              key={q.slug}
              href={`/qualification/${q.slug}`}
              className="px-2.5 py-1 rounded bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold"
            >
              {q.label}
            </Link>
          ))}
        </div>
      </section>

      <JobsPortalClient jobs={jobs} trendingJobs={trendingJobs} stateCounts={stateCounts} />
    </div>
  );
}
