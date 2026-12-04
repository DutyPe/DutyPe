"use client";

import { useEffect, useMemo, useState } from "react";
import { BadgeCheck, BarChart3, Briefcase, Building2, Download, Eye, Flame, IndianRupee, MapPin, PhoneCall, Search, Smartphone, X } from "lucide-react";

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.dutype.app";

interface DirectJobItem {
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
  hrPhone: string;
  categories: string[];
  salaryAndDuty: string[];
  benefits: string[];
  documentsRequired: string[];
  interviewDetails: string[];
}

const CHIPS = ["All Jobs", "10th Pass", "12th Pass", "ITI", "Diploma", "Fresher", "Apprentice", "ON Roll", "Female"];

export function DirectJobAlertsSubpathClient({ jobs }: { jobs: DirectJobItem[] }) {
  const [query, setQuery] = useState("");
  const [chip, setChip] = useState("All Jobs");
  const [selected, setSelected] = useState<DirectJobItem | null>(null);
  const [visitStats, setVisitStats] = useState<{ total: number; today: number }>({ total: 0, today: 0 });

  useEffect(() => {
    fetch("/api/portal-visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ site: "dutype.in/jobalerts", pagePath: "/jobalerts" }),
      keepalive: true
    })
      .then(() => fetch("/api/portal-visits", { cache: "no-store" }))
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { portals?: Array<{ site: string; totalViews: number; todayViews: number }> } | null) => {
        if (!data?.portals) return;
        const row = data.portals.find((p) => p.site === "dutype.in/jobalerts" || p.site === "jobalerts.dutype.in");
        if (row) setVisitStats({ total: row.totalViews || 0, today: row.todayViews || 0 });
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((job) => {
      if (chip !== "All Jobs") {
        const hay = `${job.categories.join(" ")} ${job.employmentType} ${job.title}`.toLowerCase();
        if (chip === "10th Pass" && !/10th/.test(hay)) return false;
        if (chip === "12th Pass" && !/12th/.test(hay)) return false;
        if (chip === "ITI" && !/\biti\b/.test(hay)) return false;
        if (chip === "Diploma" && !/diploma/.test(hay)) return false;
        if (chip === "Fresher" && !/fresher/.test(hay)) return false;
        if (chip === "Apprentice" && !/apprentice/.test(hay)) return false;
        if (chip === "ON Roll" && !/on\s*roll|permanent|company payroll/.test(hay)) return false;
        if (chip === "Female" && !/female/.test(`${hay} ${job.whoCanApply}`.toLowerCase())) return false;
      }
      if (q) {
        const hay = `${job.companyName} ${job.postName} ${job.location} ${job.state}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [jobs, query, chip]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F2942]">
      <header className="bg-[#0F2942] text-white border-b-4 border-[#059669] px-4 py-3">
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
                Verified Direct HR Jobs — DutyPe JobAlerts
              </h1>
              <p className="text-xs text-slate-300">Verified Factory, ITI, Diploma, 10th/12th &amp; Company Payroll Openings</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <a href="https://jobalerts.dutype.in" target="_blank" rel="noopener noreferrer" className="bg-[#1D4ED8] hover:bg-blue-700 px-3 py-1.5 rounded-lg">
              Open Subdomain Portal
            </a>
            <a href="https://govtjobsalerts.dutype.in" target="_blank" rel="noopener noreferrer" className="bg-white/15 px-3 py-1.5 rounded-lg">
              GovtJobAlerts
            </a>
            <a href="https://jobs.dutype.in" className="bg-white/15 px-3 py-1.5 rounded-lg">
              All State Govt Jobs
            </a>
            <a href="/worker" className="bg-[#059669] text-white px-3 py-1.5 rounded-lg">
              Open DutyPe App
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
                ? `${visitStats.total.toLocaleString("en-IN")} Visited Direct JobAlerts`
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

        <div className="bg-white border border-blue-100 rounded-xl p-3 space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search company, ITI, Helper, CNC Operator, Sanand, Noida, Pune..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CHIPS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setChip(c)}
                className={`px-3 py-1 rounded-full text-xs font-extrabold border ${
                  chip === c ? "bg-[#0B2340] text-[#FFD54F] border-[#0B2340]" : "bg-[#F4FBFF] text-[#0B2340] border-blue-200"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((job) => (
            <article key={job.id} className="bg-white border border-blue-100 rounded-xl p-4 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="bg-red-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">🔥 URGENT HIRING</span>
                  {job.hrPhone && (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      HR Phone Inside
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Building2 className="w-4 h-4 text-[#0B2340] shrink-0" />
                    <span className="text-xs font-extrabold uppercase truncate text-slate-700">{job.companyName}</span>
                  </div>
                  <BadgeCheck className="w-4 h-4 text-blue-600 shrink-0" />
                </div>
                <h2 className="text-sm font-extrabold text-[#0B2340] line-clamp-2 mb-2">{job.postName}</h2>
                <div className="flex items-center gap-1 text-xs font-semibold text-slate-700 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-red-600 shrink-0" />
                  <span className="truncate">{job.location} ({job.state})</span>
                </div>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-extrabold px-2 py-0.5 rounded-full">
                    <IndianRupee className="w-3 h-3" /> {job.salaryPill}
                  </span>
                  <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-800 border border-purple-200 text-[11px] font-bold px-2 py-0.5 rounded-full">
                    <Briefcase className="w-3 h-3" /> {job.experiencePill}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(job)}
                className="w-full inline-flex items-center justify-center gap-1.5 bg-[#046BD2] hover:bg-[#0B2340] text-white font-extrabold text-xs py-2.5 rounded-lg"
              >
                <Eye className="w-3.5 h-3.5" /> View Job &amp; Call HR
              </button>
            </article>
          ))}
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/60 p-3 flex items-center justify-center">
          <div className="bg-[#F4FBFF] rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-blue-200">
            <div className="bg-[#0B2340] text-white p-4 flex items-start justify-between gap-3 sticky top-0">
              <div>
                <div className="text-[11px] text-amber-300 font-bold uppercase">{selected.companyName} · {selected.location}</div>
                <h2 className="text-base sm:text-lg font-extrabold">{selected.postName}</h2>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="bg-white/15 rounded-full p-1.5">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3 text-xs sm:text-sm">
              <div className="bg-white border-2 border-emerald-500 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-extrabold text-emerald-700">Direct HR Call (Zero Fees)</div>
                  <div className="text-lg font-extrabold text-[#0B2340]">{selected.hrPhone ? `+91 ${selected.hrPhone}` : "Direct Walk-in"}</div>
                </div>
                {selected.hrPhone && (
                  <a href={`tel:+91${selected.hrPhone}`} className="inline-flex items-center gap-1.5 bg-emerald-600 text-white font-extrabold px-4 py-2 rounded-lg text-xs">
                    <PhoneCall className="w-4 h-4" /> Call HR Now
                  </a>
                )}
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1 text-xs">
                <div><strong>Work Type:</strong> {selected.workType}</div>
                <div><strong>Vacancies:</strong> {selected.totalVacancies}</div>
                <div><strong>Employment Type:</strong> {selected.employmentType}</div>
                <div><strong>Who Can Apply:</strong> {selected.whoCanApply}</div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-white border border-slate-200 rounded-xl p-3">
                  <div className="font-extrabold text-[#0B2340] mb-1">Salary &amp; Duty</div>
                  <ul className="list-disc pl-4 space-y-1">{selected.salaryAndDuty.map((s, i) => <li key={i}>{s}</li>)}</ul>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3">
                  <div className="font-extrabold text-[#0B2340] mb-1">Benefits &amp; Interview</div>
                  <ul className="list-disc pl-4 space-y-1">{[...selected.benefits.slice(0, 4), ...selected.interviewDetails.slice(0, 3)].map((b, i) => <li key={i}>{b}</li>)}</ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
