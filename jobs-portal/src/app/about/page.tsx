import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/jobs";

export const metadata: Metadata = {
  title: "About DutyPe Job Alerts",
  description: "Learn about DutyPe Job Alerts (jobs.dutype.in) — fast, structured Govt, PSU, Bank & Railway job notifications across India.",
  alternates: { canonical: `${SITE_URL}/about` }
};

export default function AboutPage() {
  return (
    <div className="bg-white border border-slate-300 rounded-lg overflow-hidden shadow-xs">
      <div className="bg-[#0A2540] text-white px-4 py-3 border-b-4 border-fja-red">
        <h1 className="text-lg font-extrabold">About DutyPe Job Alerts (jobs.dutype.in)</h1>
      </div>
      <div className="p-4 sm:p-6 space-y-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
        <p>
          <strong>DutyPe Job Alerts</strong> is a free, mobile-first employment information portal operated by{" "}
          <a href="https://dutype.in" className="text-fja-link font-bold underline">
            DutyPe
          </a>
          . Our mission is to make verified Central and State Government recruitment notifications, Important Dates,
          Application Fees, Age Limits, Admit Cards, and Official Results easy to scan on any mobile connection across
          all 28 Indian States and 8 Union Territories.
        </p>
        <p>
          Alongside government exam alerts here on <strong>jobs.dutype.in</strong>, our main platform at{" "}
          <a href="https://dutype.in" className="text-fja-link font-bold underline">
            dutype.in
          </a>{" "}
          helps blue-collar workers and local businesses connect for immediate daily-wage shifts, warehouse, delivery,
          driving, and helper jobs with zero brokerage fees.
        </p>
        <p className="pt-2">
          <Link href="/" className="text-fja-link font-bold underline">
            ← Browse Latest Govt Job Alerts
          </Link>
        </p>
      </div>
    </div>
  );
}
