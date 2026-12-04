"use client";

import { useEffect, useMemo, useState } from "react";
import { BarChart3, Calendar, Download, ExternalLink, Eye, Flame, Pin, Search, Smartphone, X } from "lucide-react";

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.dutype.app";

interface GovtJobRow {
  id: string;
  slug: string;
  title: string;
  isPinned?: boolean;
  section: string;
  organization: string;
  postName: string;
  totalVacancies: string;
  location: string;
  qualification: string;
  postDate: string;
  lastDate: string;
  importantDates?: Array<{ event: string; date: string }>;
  applicationFee?: Array<{ category: string; amount: string }>;
  importantLinks?: Array<{ label: string; url: string }>;
  summary: string;
}

const BOXES = ["New Updates", "Upcoming", "State Job News", "Central Job News", "Admit Card", "Result"] as const;

export function GovtJobsSubpathClient({ jobs }: { jobs: GovtJobRow[] }) {
  const [query, setQuery] = useState("");
  const [section, setSection] = useState("All");
  const [selected, setSelected] = useState<GovtJobRow | null>(null);
  const [visitStats, setVisitStats] = useState<{ total: number; today: number }>({ total: 0, today: 0 });

  useEffect(() => {
    fetch("/api/portal-visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ site: "dutype.in/govtjobsalerts", pagePath: "/govtjobsalerts" }),
      keepalive: true
    })
      .then(() => fetch("/api/portal-visits", { cache: "no-store" }))
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { portals?: Array<{ site: string; totalViews: number; todayViews: number }> } | null) => {
        if (!data?.portals) return;
        const row = data.portals.find((p) => p.site === "dutype.in/govtjobsalerts" || p.site === "govtjobsalerts.dutype.in");
        if (row) setVisitStats({ total: row.totalViews || 0, today: row.todayViews || 0 });
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((j) => {
      if (section !== "All" && j.section !== section) return false;
      if (q) {
        const hay = `${j.title} ${j.organization} ${j.location} ${j.qualification}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [jobs, query, section]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="bg-[#0F2942] text-white border-b-4 border-[#1D4ED8] px-4 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/dutype-logo.webp"
              alt="DutyPe"
              width={36}
              height={36}
              style={{ background: "transparent", border: "none", borderRadius: 0, boxShadow: "none", objectFit: "contain" }}
              className="w-9 h-9 shrink-0"
            />
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-300" />
                DutyPe GovtJobAlerts 2026
              </h1>
              <p className="text-xs text-slate-300">New Updates, Upcoming Forms, State &amp; Central PSC, Admit Cards &amp; Results</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <a href="https://govtjobsalerts.dutype.in" className="bg-[#1D4ED8] hover:bg-blue-700 px-3 py-1.5 rounded-lg">
              Open Subdomain Portal
            </a>
            <a href="https://jobalerts.dutype.in" target="_blank" rel="noopener noreferrer" className="bg-amber-400 text-[#0F2942] px-3 py-1.5 rounded-lg">
              Direct HR Jobs
            </a>
            <a href="https://jobs.dutype.in" className="bg-white/15 px-3 py-1.5 rounded-lg">
              All State Portal
            </a>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-3 py-5 space-y-4">
        <div className="bg-gradient-to-r from-emerald-50 via-white to-amber-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 bg-emerald-600 text-white font-extrabold px-2.5 py-1 rounded-full">
              <Eye className="w-3.5 h-3.5" />
              {visitStats.total > 0
                ? `${visitStats.total.toLocaleString("en-IN")} Visited GovtJobAlerts`
                : "Live Portal Visitor Tracking"}
            </span>
            {visitStats.today > 0 && (
              <span className="font-bold text-emerald-900 bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-full">
                +{visitStats.today.toLocaleString("en-IN")} Applied / Browsed Today
              </span>
            )}
            <a
              href="/visitors"
              className="inline-flex items-center gap-1 font-bold text-[#0A2540] bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-full border border-slate-200"
            >
              <BarChart3 className="w-3.5 h-3.5 text-emerald-700" /> View Visitor Stats
            </a>
          </div>
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-[#087F68] hover:bg-[#066855] text-white font-extrabold text-xs sm:text-sm px-3.5 py-2 rounded-lg shadow-xs shrink-0"
          >
            <Smartphone className="w-4 h-4 text-amber-300" />
            <span>Download DutyPe App · Govt &amp; Local Jobs in 1 App</span>
            <Download className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="bg-white border border-slate-300 rounded-lg p-3 flex flex-col md:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SSC, Railway, GDS, State PSC, Admit Card, Result..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["All", ...BOXES].map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setSection(b)}
                className={`px-2.5 py-1.5 rounded text-xs font-bold border ${
                  section === b ? "bg-[#046BD2] text-white border-[#046BD2]" : "bg-slate-50 text-slate-700 border-slate-300"
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {BOXES.map((box) => {
            const list =
              box === "New Updates"
                ? filtered.slice(0, 18)
                : filtered.filter((j) => j.section === box).slice(0, 18);
            if (section !== "All" && section !== box) return null;

            return (
              <section key={box} className="bg-white border-2 border-[#046BD2] rounded-lg overflow-hidden">
                <div className="bg-[#0A2540] text-white px-3.5 py-2 font-extrabold text-sm flex justify-between">
                  <span>{box}</span>
                  <span className="text-xs bg-white/20 px-2 rounded-full">{list.length}</span>
                </div>
                <ul className="divide-y divide-slate-200 text-xs">
                  {list.map((job) => (
                    <li key={job.id}>
                      <button
                        type="button"
                        onClick={() => setSelected(job)}
                        className="w-full text-left px-3 py-2.5 hover:bg-blue-50 transition-colors"
                      >
                        <div className="font-bold text-[#046BD2] leading-snug">
                          • {job.title} {job.isPinned && <Pin className="inline w-3 h-3 text-red-600" />}
                        </div>
                        <div className="text-[11px] text-slate-600 mt-0.5 flex justify-between">
                          <span>{job.organization}</span>
                          <span className="font-semibold text-red-700">{job.lastDate}</span>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/60 p-3 flex items-center justify-center">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl border border-slate-300">
            <div className="bg-[#0A2540] text-white p-4 flex items-start justify-between gap-3 sticky top-0">
              <div>
                <div className="text-[11px] text-blue-200 font-bold uppercase">{selected.organization} · {selected.location}</div>
                <h2 className="text-base sm:text-lg font-extrabold">{selected.title}</h2>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="bg-white/15 hover:bg-white/25 rounded-full p-1.5">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-4 text-xs sm:text-sm">
              <p className="bg-blue-50 border border-blue-200 rounded-md p-3 text-slate-700">{selected.summary}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="border border-slate-200 rounded-lg p-3">
                  <div className="font-extrabold text-[#0A2540] mb-1.5 flex items-center gap-1"><Calendar className="w-4 h-4" /> Dates</div>
                  <div className="text-xs space-y-1">
                    <div>Published: <strong>{selected.postDate}</strong></div>
                    <div>Last Date: <strong className="text-red-700">{selected.lastDate}</strong></div>
                  </div>
                </div>
                <div className="border border-slate-200 rounded-lg p-3">
                  <div className="font-extrabold text-[#0A2540] mb-1.5">Vacancies &amp; Qualification</div>
                  <div className="text-xs space-y-1">
                    <div>Posts: <strong className="text-emerald-700">{selected.totalVacancies}</strong></div>
                    <div>Eligibility: <strong>{selected.qualification}</strong></div>
                  </div>
                </div>
              </div>
              <div className="border border-blue-200 rounded-lg overflow-hidden">
                <div className="bg-[#046BD2] text-white px-3 py-2 font-extrabold text-xs">Official Links</div>
                <div className="divide-y divide-slate-200">
                  {(selected.importantLinks || []).slice(0, 6).map((lnk, i) => (
                    <a
                      key={i}
                      href={lnk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between px-3 py-2 text-xs font-bold text-[#046BD2] hover:bg-blue-50"
                    >
                      <span>{lnk.label}</span>
                      <span className="inline-flex items-center gap-1 underline">Open Link <ExternalLink className="w-3.5 h-3.5" /></span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
