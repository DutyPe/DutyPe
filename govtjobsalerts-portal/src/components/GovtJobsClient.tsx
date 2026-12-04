"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Calculator,
  Clock,
  ExternalLink,
  FileArchive,
  Flame,
  MapPin,
  Percent,
  Pin,
  RotateCcw,
  Search,
} from "lucide-react";
import type { GovtJobItem } from "@/lib/govt-jobs";
import { evaluateJobLifecycle, isTodayInIst } from "@/lib/lifecycle";
import { AdSlot } from "@/components/AdSlot";
import { StudentToolsWidget } from "@/components/StudentToolsWidget";

interface GovtJobsClientProps {
  jobs: GovtJobItem[];
}

const BOX_STYLES: Record<string, { header: string; border: string; slug: string }> = {
  "New Updates": { header: "bg-[#1D4ED8] text-white", border: "border-slate-200", slug: "box-new-updates" },
  Upcoming: { header: "bg-[#0F2942] text-white", border: "border-slate-200", slug: "box-upcoming" },
  "State Job News": { header: "bg-[#DC2626] text-white", border: "border-slate-200", slug: "box-state-job-news" },
  "Central Job News": { header: "bg-[#059669] text-white", border: "border-slate-200", slug: "box-central-job-news" },
  "Admit Card": { header: "bg-[#D97706] text-white", border: "border-slate-200", slug: "box-admit-card" },
  Result: { header: "bg-[#0F2942] text-white", border: "border-slate-200", slug: "box-result" },
};

const STATE_PILLS = ["All", "All India", "Telangana", "Andhra Pradesh", "Karnataka", "Maharashtra", "Delhi", "Uttar Pradesh", "Bihar"] as const;
const QUAL_CHIPS = ["All", "10th Pass", "12th Pass", "ITI / Diploma", "Graduate", "Post Graduate", "B.Tech / Medical"] as const;
const CAT_TABS = ["All", "New Updates", "State Govt", "Central Govt", "Bank", "Railway", "Police/Defence", "Admit Card", "Results"] as const;

function matchesQual(job: GovtJobItem, chip: string): boolean {
  if (chip === "All") return true;
  const hay = `${job.qualification} ${job.title} ${job.postName}`.toLowerCase();
  if (chip === "10th Pass") return /\b10th\b|ssc\b|matric|8th|mts|gds/.test(hay);
  if (chip === "12th Pass") return /\b12th\b|10\+2|inter|chsl/.test(hay);
  if (chip === "ITI / Diploma") return /\biti\b|diploma|polytechnic|apprentice/.test(hay);
  if (chip === "Graduate") return /graduate|degree|b\.a\b|b\.com|b\.sc|any degree/.test(hay);
  if (chip === "Post Graduate") return /post graduate|master|m\.sc|m\.a\b|m\.com|m\.tech|mba|phd/.test(hay);
  if (chip === "B.Tech / Medical") return /b\.tech|b\.e\b|engineering|mbbs|nursing|medical/.test(hay);
  return true;
}

function matchesCatTab(job: GovtJobItem, tab: string, isNew: boolean): boolean {
  if (tab === "All") return true;
  if (tab === "New Updates") return isNew || job.section === "New Updates";
  const hay = `${job.section} ${job.title} ${job.organization} ${job.tags.join(" ")}`.toLowerCase();
  if (tab === "State Govt") return job.section === "State Job News";
  if (tab === "Central Govt") return job.section === "Central Job News";
  if (tab === "Bank") return /bank|ibps|sbi|rbi/.test(hay);
  if (tab === "Railway") return /railway|rrb|rrc/.test(hay);
  if (tab === "Police/Defence") return /police|constable|defence|army|navy|air force|crpf|bsf|cisf/.test(hay);
  if (tab === "Admit Card") return job.section === "Admit Card";
  if (tab === "Results") return job.section === "Result";
  return true;
}

export function GovtJobsClient({ jobs }: GovtJobsClientProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [selectedState, setSelectedState] = useState("All");
  const [selectedQual, setSelectedQual] = useState("All");
  const [activeTab, setActiveTab] = useState("All");

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchInput.trim().toLowerCase()), 180);
    return () => clearTimeout(t);
  }, [searchInput]);

  // Evaluate real-time IST lifecycle & strictly exclude EXPIRED jobs from active home feeds
  const activeWithLifecycle = useMemo(() => {
    return jobs
      .map((job) => ({
        job,
        life: evaluateJobLifecycle(job.postDateISO, job.lastDateISO, job.lastDate, nowMs),
      }))
      .filter((x) => !x.life.isExpired);
  }, [jobs, nowMs]);

  const pulseStats = useMemo(() => {
    const activeCount = activeWithLifecycle.length;
    const newTodayCount = activeWithLifecycle.filter((x) => isTodayInIst(x.job.postDateISO, nowMs)).length;
    const closingSoonItems = activeWithLifecycle.filter((x) => x.life.isClosingSoon);
    const admitAndResults = activeWithLifecycle.filter(
      (x) => x.job.section === "Admit Card" || x.job.section === "Result"
    ).length;
    return { activeCount, newTodayCount, closingSoonItems, admitAndResults };
  }, [activeWithLifecycle, nowMs]);

  const autocompleteMatches = useMemo(() => {
    if (searchInput.trim().length < 2) return [];
    const q = searchInput.trim().toLowerCase();
    return activeWithLifecycle
      .filter(({ job }) =>
        `${job.title} ${job.organization} ${job.location} ${job.qualification}`.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [activeWithLifecycle, searchInput]);

  const filtered = useMemo(() => {
    return activeWithLifecycle.filter(({ job, life }) => {
      if (!matchesCatTab(job, activeTab, life.isNew)) return false;
      if (selectedState !== "All") {
        const hay = `${job.location} ${job.title} ${job.organization}`.toLowerCase();
        if (!hay.includes(selectedState.toLowerCase())) return false;
      }
      if (!matchesQual(job, selectedQual)) return false;
      if (debouncedQuery) {
        const hay = `${job.title} ${job.organization} ${job.location} ${job.postName} ${job.qualification}`.toLowerCase();
        if (!hay.includes(debouncedQuery)) return false;
      }
      return true;
    });
  }, [activeWithLifecycle, activeTab, selectedState, selectedQual, debouncedQuery]);

  const boxData = useMemo(() => {
    const order = ["New Updates", "Admit Card", "Result", "State Job News", "Central Job News", "Upcoming"];
    return order.map((sec) => {
      const items = sec === "New Updates" ? filtered.slice(0, 18) : filtered.filter(({ job }) => job.section === sec).slice(0, 18);
      return { sec, items };
    });
  }, [filtered]);

  const hasFilters = searchInput.trim() !== "" || selectedState !== "All" || selectedQual !== "All" || activeTab !== "All";
  const resetFilters = () => {
    setSearchInput("");
    setDebouncedQuery("");
    setSelectedState("All");
    setSelectedQual("All");
    setActiveTab("All");
  };

  return (
    <div className="space-y-4">
      {/* 1. Live 4-Stat Pulse Bar */}
      <section aria-label="Live Recruitment Pulse" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between shadow-xs">
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-500">Active Notifications</div>
            <div className="text-xl font-extrabold text-[#0F2942] tabular-nums">{pulseStats.activeCount}</div>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-blue-50 text-[#1D4ED8] px-2 py-1 rounded-full">
            <Activity className="w-3 h-3" /> Live
          </span>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between shadow-xs">
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-500">New Today (IST)</div>
            <div className="text-xl font-extrabold text-[#059669] tabular-nums">{pulseStats.newTodayCount}</div>
          </div>
          <span className="text-[10px] font-bold bg-emerald-50 text-[#059669] px-2 py-1 rounded-full">Fresh</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between shadow-xs">
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-500">Closing in 48h</div>
            <div className="text-xl font-extrabold text-[#DC2626] tabular-nums">{pulseStats.closingSoonItems.length}</div>
          </div>
          <span className="text-[10px] font-bold bg-amber-50 text-[#D97706] px-2 py-1 rounded-full animate-pulse">Urgent</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between shadow-xs">
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-500">Admit Cards &amp; Results</div>
            <div className="text-xl font-extrabold text-[#0F2942] tabular-nums">{pulseStats.admitAndResults}</div>
          </div>
          <Link href="/#box-admit-card" className="text-[10px] font-bold bg-slate-100 text-[#0F2942] px-2 py-1 rounded-full hover:bg-slate-200">
            View →
          </Link>
        </div>
      </section>

      {/* 2. Closing Soon Urgency Cards */}
      {pulseStats.closingSoonItems.length > 0 && (
        <section aria-label="Closing Soon Deadlines" className="bg-white border border-amber-200 rounded-xl p-3.5 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#0F2942] flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#DC2626] animate-pulse" />
              <span>Closing Soon — Last 48 Hours to Apply</span>
            </h2>
            <span className="text-[11px] font-bold text-[#D97706] tabular-nums">{pulseStats.closingSoonItems.length} Urgent</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1.5 snap-x">
            {pulseStats.closingSoonItems.slice(0, 12).map(({ job, life }) => (
              <Link
                key={job.id}
                href={`/jobs/${job.slug}`}
                className="min-w-[260px] max-w-[280px] snap-start bg-amber-50/70 hover:bg-amber-100/70 border border-amber-300 rounded-xl p-3 shrink-0 flex flex-col justify-between gap-2 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10.5px] font-extrabold bg-[#DC2626] text-white px-2 py-0.5 rounded-full animate-pulse tabular-nums">
                    {life.badgeText}
                  </span>
                  <span className="text-[10.5px] font-bold text-slate-600">{job.location}</span>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-[#0F2942] line-clamp-1" title={job.organization}>
                    {job.organization}
                  </div>
                  <div className="text-xs font-extrabold text-[#1D4ED8] line-clamp-2 mt-0.5">{job.title}</div>
                </div>
                <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-amber-200 tabular-nums">
                  <span className="font-bold text-[#059669]">{job.totalVacancies}</span>
                  <span className="font-bold text-[#DC2626]">Last: {job.lastDate}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 3. Trending Cards (Strictly Active & Verified) */}
      <section className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h1 className="text-sm sm:text-base font-extrabold text-[#0F2942] flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-[#DC2626]" />
            <span>Latest GovtJobAlerts 2026 — Quick Apply Notifications</span>
          </h1>
          <span className="text-[11px] font-bold bg-blue-50 text-[#1D4ED8] border border-blue-200 px-2.5 py-0.5 rounded-full tabular-nums">
            {activeWithLifecycle.length} Active Alerts
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {activeWithLifecycle.slice(0, 8).map(({ job, life }, idx) => (
            <Link
              key={job.id}
              href={`/jobs/${job.slug}`}
              className={`p-3 rounded-xl border text-xs font-bold leading-snug transition-colors flex flex-col justify-between gap-1.5 ${
                idx % 4 === 0
                  ? "bg-red-50/70 border-red-200 text-red-950 hover:bg-red-100/70"
                  : idx % 4 === 1
                    ? "bg-blue-50/70 border-blue-200 text-[#0F2942] hover:bg-blue-100/70"
                    : idx % 4 === 2
                      ? "bg-emerald-50/70 border-emerald-200 text-emerald-950 hover:bg-emerald-100/70"
                      : "bg-amber-50/70 border-amber-200 text-amber-950 hover:bg-amber-100/70"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-extrabold text-slate-600 line-clamp-1" title={job.organization}>
                  {job.organization}
                </span>
                {life.isClosingSoon ? (
                  <span className="text-[9.5px] bg-[#DC2626] text-white px-1.5 py-0.5 rounded shrink-0">{life.badgeText}</span>
                ) : life.isNew ? (
                  <span className="text-[9.5px] bg-[#059669] text-white px-1.5 py-0.5 rounded shrink-0">NEW</span>
                ) : null}
              </div>
              <div className="line-clamp-2">{job.title}</div>
              <div className="text-[10.5px] font-semibold opacity-90 flex items-center justify-between tabular-nums">
                <span className="text-[#059669] font-bold">{job.totalVacancies}</span>
                <span className="text-[#DC2626]">Last: {job.lastDate}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Instant Search Bar & Multi-Filter Matrix */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchInput}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setShowSuggestions(true);
            }}
            placeholder="Search by exam, board, role, qualification, or state..."
            className="w-full pl-10 pr-3 py-2.5 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]"
          />
          {showSuggestions && autocompleteMatches.length > 0 && (
            <div className="absolute z-20 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg divide-y divide-slate-100 overflow-hidden">
              {autocompleteMatches.map(({ job }) => (
                <Link key={job.id} href={`/jobs/${job.slug}`} className="block px-3.5 py-2 hover:bg-slate-50 text-xs">
                  <div className="font-bold text-[#0F2942] truncate">{job.title}</div>
                  <div className="text-[11px] text-slate-500 truncate">{job.organization} · {job.totalVacancies}</div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-500 mr-1 inline-flex items-center gap-1">
            <MapPin className="w-3 h-3" /> State:
          </span>
          {STATE_PILLS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setSelectedState(st)}
              className={`px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ${
                selectedState === st
                  ? "bg-[#0F2942] text-white border-[#0F2942]"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-500 mr-1">Qualification:</span>
          {QUAL_CHIPS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setSelectedQual(q)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                selectedQual === q
                  ? "bg-[#1D4ED8] text-white border-[#1D4ED8]"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {q}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
          <div className="flex flex-wrap gap-1.5">
            {CAT_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                  activeTab === tab
                    ? "bg-[#059669] text-white border-[#059669]"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#DC2626] hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Filters
            </button>
          )}
        </div>
      </section>

      {/* 5. Mid-Page DutyPe Daily Work Cross-Promo Banner */}
      <div className="bg-amber-50 border border-amber-300 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs shadow-xs">
        <p className="font-bold text-[#0F2942]">
          Need immediate daily-wage shifts, delivery, helper, driving, or warehouse work near you today?
        </p>
        <a
          href="https://dutype.in"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 bg-[#059669] hover:bg-emerald-700 text-white font-bold px-3.5 py-1.5 rounded-lg shrink-0 transition-colors"
        >
          <span>Find Instant Local Work on DutyPe.in</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* 6. Categorized Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {boxData.map(({ sec, items }) => {
          const st = BOX_STYLES[sec] || BOX_STYLES["New Updates"];
          if (items.length === 0 && activeTab !== "All") return null;

          return (
            <section
              key={sec}
              id={st.slug}
              className={`bg-white border ${st.border} rounded-xl overflow-hidden flex flex-col shadow-xs`}
            >
              <div className={`${st.header} px-3.5 py-2.5 font-extrabold text-sm flex items-center justify-between`}>
                <span>{sec}</span>
                <span className="text-[11px] bg-white/20 px-2 py-0.5 rounded-full tabular-nums">{items.length}</span>
              </div>
              <ul className="divide-y divide-slate-100 flex-1 text-xs sm:text-[13px]">
                {items.length === 0 ? (
                  <li className="p-4 text-slate-500 text-center">No active notifications match right now.</li>
                ) : (
                  items.map(({ job, life }) => (
                    <li key={job.id} className="hover:bg-slate-50 transition-colors">
                      <Link href={`/jobs/${job.slug}`} className="block px-3.5 py-2.5">
                        <div className="font-bold text-[#1D4ED8] hover:text-[#DC2626] leading-snug flex items-start gap-1.5">
                          <span className="text-slate-400 mt-0.5">•</span>
                          <span className="flex-1 line-clamp-2" title={job.title}>
                            {job.title}
                            {job.isPinned && <Pin className="inline w-3 h-3 text-[#DC2626] ml-1 -mt-0.5" />}
                            {life.isClosingSoon ? (
                              <span className="ml-1.5 text-[9.5px] bg-[#DC2626] text-white px-1.5 py-0.5 rounded">{life.badgeText}</span>
                            ) : life.isNew ? (
                              <span className="ml-1.5 text-[9.5px] bg-[#059669] text-white px-1.5 py-0.5 rounded">NEW</span>
                            ) : null}
                          </span>
                        </div>
                        <div className="pl-3 mt-1 text-[11px] text-slate-600 flex items-center justify-between gap-2 tabular-nums">
                          <span className="line-clamp-1" title={job.organization}>{job.organization}</span>
                          <span className="font-bold text-[#DC2626] shrink-0">{job.lastDate}</span>
                        </div>
                      </Link>
                    </li>
                  ))
                )}
              </ul>
            </section>
          );
        })}
      </div>

      {/* 7. Responsive Active Notifications Table (with AdSlot after every 6th row) */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="bg-[#0F2942] text-white px-4 py-3 flex items-center justify-between">
          <h2 className="text-sm sm:text-base font-extrabold">All Active Govt Recruitment Alerts</h2>
          <span className="text-[11px] bg-white/15 px-2.5 py-0.5 rounded-full font-bold tabular-nums">
            Showing {Math.min(filtered.length, 48)} of {filtered.length}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="jao-table">
            <thead>
              <tr>
                <th>Post Date</th>
                <th>Organization &amp; Location</th>
                <th>Post Name &amp; Vacancies</th>
                <th>Qualification</th>
                <th>Last Date</th>
                <th className="text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 48).map(({ job, life }, idx) => (
                <Fragment key={job.id}>
                  <tr>
                    <td className="whitespace-nowrap text-slate-600 tabular-nums">{job.postDate}</td>
                    <td className="max-w-[240px]">
                      <div className="font-bold text-[#0F2942] line-clamp-2" title={job.organization}>{job.organization}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{job.location}</div>
                    </td>
                    <td>
                      <Link href={`/jobs/${job.slug}`} className="font-bold text-[#1D4ED8] hover:underline line-clamp-2">
                        {job.postName}
                      </Link>
                      <div className="text-xs font-bold text-[#059669] mt-0.5 tabular-nums">{job.totalVacancies}</div>
                    </td>
                    <td className="text-xs text-slate-700">{job.qualification}</td>
                    <td className="whitespace-nowrap tabular-nums">
                      <div className="font-bold text-[#DC2626]">{job.lastDate}</div>
                      {life.isClosingSoon && (
                        <span className="inline-block mt-1 text-[10px] font-bold bg-amber-100 text-[#D97706] px-1.5 py-0.5 rounded">
                          {life.badgeText}
                        </span>
                      )}
                    </td>
                    <td className="text-center whitespace-nowrap">
                      <Link
                        href={`/jobs/${job.slug}`}
                        className="inline-block bg-[#059669] hover:bg-emerald-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                  {(idx + 1) % 6 === 0 && idx + 1 < Math.min(filtered.length, 48) && (
                    <tr>
                      <td colSpan={6} className="bg-slate-50/70 p-2">
                        <AdSlot placement="infeed" className="my-0" />
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 8. Interactive Tools Widget + Quick Links to Standalone Tool Pages */}
      <StudentToolsWidget />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Link href="/tools/age-calculator" className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-[#1D4ED8] transition-colors flex items-start gap-3">
          <Calculator className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
          <div>
            <div className="font-extrabold text-sm text-[#0F2942] flex items-center gap-1">Age Calculator Page <ArrowRight className="w-3.5 h-3.5" /></div>
            <p className="text-xs text-slate-600 mt-0.5">Open dedicated Age Calculator URL.</p>
          </div>
        </Link>
        <Link href="/tools/marks-calculator" className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-[#059669] transition-colors flex items-start gap-3">
          <Percent className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
          <div>
            <div className="font-extrabold text-sm text-[#0F2942] flex items-center gap-1">Marks Calculator Page <ArrowRight className="w-3.5 h-3.5" /></div>
            <p className="text-xs text-slate-600 mt-0.5">Negative score &amp; merit calculator.</p>
          </div>
        </Link>
        <Link href="/tools/image-compressor" className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-[#D97706] transition-colors flex items-start gap-3">
          <FileArchive className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
          <div>
            <div className="font-extrabold text-sm text-[#0F2942] flex items-center gap-1">Photo Compressor Page <ArrowRight className="w-3.5 h-3.5" /></div>
            <p className="text-xs text-slate-600 mt-0.5">Exact 20KB–50KB photo/signature tool.</p>
          </div>
        </Link>
      </div>

      <AdSlot placement="video" />
      <AdSlot placement="multiplex" />
    </div>
  );
}
