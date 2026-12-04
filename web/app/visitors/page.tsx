"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface PortalStat {
  site: string;
  totalViews: number;
  todayViews: number;
  lastPath: string;
  recentDays: Record<string, number>;
}

const KNOWN_SITES = [
  { site: "jobs.dutype.in", label: "All-India State Govt Alerts", href: "https://jobs.dutype.in" },
  { site: "govtjobsalerts.dutype.in", label: "GovtJobAlerts (JobAlertOnline Style)", href: "https://govtjobsalerts.dutype.in" },
  { site: "jobalerts.dutype.in", label: "Direct HR JobAlerts (AlertJob Style)", href: "https://jobalerts.dutype.in" },
  { site: "dutype.in/govtjobsalerts", label: "DutyPe Main Path: /govtjobsalerts", href: "/govtjobsalerts" },
  { site: "dutype.in/jobalerts", label: "DutyPe Main Path: /jobalerts", href: "/jobalerts" }
];

export default function VisitorsDashboardPage() {
  const [portals, setPortals] = useState<PortalStat[]>([]);
  const [today, setToday] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/portal-visits", { cache: "no-store" });
      const data = await res.json();
      setPortals(data.portals || []);
      setToday(data.today || "");
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const bySite = new Map(portals.map((p) => [p.site, p]));
  const totalAll = portals.reduce((sum, p) => sum + (p.totalViews || 0), 0);
  const todayAll = portals.reduce((sum, p) => sum + (p.todayViews || 0), 0);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="bg-[#0A2540] text-white rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold">DutyPe Portals — Live Visitor Analytics</h1>
            <p className="text-xs sm:text-sm text-blue-200 mt-1">
              Real-time Firestore pageview counter across all DutyPe Job Portals {today ? `(UTC Date: ${today})` : ""}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={load}
              className="bg-amber-400 hover:bg-amber-300 text-[#0A2540] font-bold text-xs px-3.5 py-2 rounded-lg"
            >
              {loading ? "Refreshing..." : "Refresh Stats"}
            </button>
            <Link href="/" className="bg-white/15 hover:bg-white/25 text-white font-bold text-xs px-3.5 py-2 rounded-lg">
              DutyPe Home
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs font-bold uppercase text-slate-500">Total Tracked Pageviews</div>
            <div className="text-3xl font-extrabold text-[#0A2540] mt-1">{totalAll.toLocaleString("en-IN")}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs font-bold uppercase text-slate-500">Visits Today</div>
            <div className="text-3xl font-extrabold text-emerald-700 mt-1">{todayAll.toLocaleString("en-IN")}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs font-bold uppercase text-slate-500">Active Job Portals</div>
            <div className="text-3xl font-extrabold text-blue-700 mt-1">{KNOWN_SITES.length}</div>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-slate-100 border-b border-slate-200 font-extrabold text-sm text-[#0A2540]">
            Traffic Breakdown by Portal
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                  <th className="p-3">Portal / Host</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Today</th>
                  <th className="p-3">All-Time Views</th>
                  <th className="p-3">Last Path</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {KNOWN_SITES.map((item) => {
                  const stat = bySite.get(item.site);
                  return (
                    <tr key={item.site} className="hover:bg-blue-50/40">
                      <td className="p-3 font-bold text-blue-700">
                        <a href={item.href} target="_blank" rel="noopener noreferrer" className="underline">
                          {item.site}
                        </a>
                      </td>
                      <td className="p-3 text-xs text-slate-600">{item.label}</td>
                      <td className="p-3 font-extrabold text-emerald-700">{(stat?.todayViews || 0).toLocaleString("en-IN")}</td>
                      <td className="p-3 font-extrabold text-[#0A2540]">{(stat?.totalViews || 0).toLocaleString("en-IN")}</td>
                      <td className="p-3 text-xs font-mono text-slate-500">{stat?.lastPath || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-slate-700 space-y-1.5">
          <div className="font-extrabold text-[#0A2540]">Google Analytics (GA4) &amp; Search Console Note</div>
          <p>
            This dashboard starts counting every real visit immediately from deploy time. For historical search impressions &amp; clicks, view{" "}
            <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline font-bold">
              Google Search Console
            </a>
            , and once your GA4 Measurement ID (<code className="bg-white px-1 rounded">G-XXXXXXXXXX</code>) is set in{" "}
            <code className="bg-white px-1 rounded">NEXT_PUBLIC_GA_MEASUREMENT_ID</code>, Google Analytics Real-Time reports will also light up automatically.
          </p>
        </section>
      </div>
    </main>
  );
}
