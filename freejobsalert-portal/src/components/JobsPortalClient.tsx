"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  RotateCcw,
  Flame,
  ExternalLink,
  Calendar,
  MapPin,
  ArrowRight,
  Clock,
  Activity,
} from "lucide-react";
import { JobAlert, JobCategory } from "@/types/job";
import { CATEGORIES, CATEGORY_ANCHORS } from "@/lib/jobs";
import { INDIAN_STATES, getStateSlug, normalizeStateName } from "@/lib/states";
import { evaluateJobLifecycle, isTodayInIst } from "@/lib/lifecycle";
import { AdSlot } from "@/components/AdSlot";
import { StudentToolsWidget } from "@/components/StudentToolsWidget";

interface JobsPortalClientProps {
  jobs: JobAlert[];
  trendingJobs: JobAlert[];
  stateCounts: Record<string, number>;
}

const PINNED_STATES = [
  "All",
  "All India",
  "Telangana",
  "Andhra Pradesh",
  "Karnataka",
  "Maharashtra",
  "Delhi",
  "Uttar Pradesh",
  "Bihar",
] as const;

const QUALIFICATION_CHIPS = [
  "All",
  "10th Pass",
  "12th Pass",
  "ITI / Diploma",
  "Graduate",
  "Post Graduate",
  "B.Tech / Medical",
] as const;
type QualChip = (typeof QUALIFICATION_CHIPS)[number];

const CATEGORY_TABS = [
  "All",
  "New Updates",
  "State Govt",
  "Central Govt",
  "Bank",
  "Railway",
  "Police/Defence",
  "Admit Card",
  "Results",
] as const;
type CategoryTab = (typeof CATEGORY_TABS)[number];

function matchesQualification(job: JobAlert, chip: QualChip): boolean {
  if (chip === "All") return true;
  const hay = `${(job.qualificationTags || []).join(" ")} ${job.qualification || ""} ${job.title}`.toLowerCase();
  if (chip === "10th Pass") return /\b10th\b|ssc\b|matric|8th|mts|gds/.test(hay);
  if (chip === "12th Pass") return /\b12th\b|10\+2|inter|chsl/.test(hay);
  if (chip === "ITI / Diploma") return /\biti\b|diploma|polytechnic|apprentice/.test(hay);
  if (chip === "Graduate") return /graduate|degree|b\.a\b|b\.com|b\.sc|any degree/.test(hay);
  if (chip === "Post Graduate") return /post graduate|master|m\.sc|m\.a\b|m\.com|m\.tech|mba|phd/.test(hay);
  if (chip === "B.Tech / Medical") return /b\.tech|b\.e\b|engineering|mbbs|nursing|medical|pharmac/.test(hay);
  return true;
}

function matchesCategoryTab(job: JobAlert, tab: CategoryTab, isNew: boolean): boolean {
  if (tab === "All") return true;
  if (tab === "New Updates") return isNew;
  const hay = `${job.category} ${job.title} ${job.recruitmentBoard}`.toLowerCase();
  if (tab === "State Govt") return job.category === "State Govt (TS / AP)" || (job.state !== "All India" && job.category === "All India Govt Jobs");
  if (tab === "Central Govt") return job.state === "All India" && /upsc|ssc|drdo|isro|aiims|central/.test(hay);
  if (tab === "Bank") return job.category === "Bank Jobs" || /bank|ibps|sbi|rbi|nabard/.test(hay);
  if (tab === "Railway") return job.category === "Railway Jobs" || /railway|rrb|rrc/.test(hay);
  if (tab === "Police/Defence") return /police|constable|defence|army|navy|air force|agniveer|crpf|bsf|cisf/.test(hay);
  if (tab === "Admit Card") return job.category === "Admit Cards";
  if (tab === "Results") return job.category === "Results";
  return true;
}

export function JobsPortalClient({ jobs, stateCounts }: JobsPortalClientProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [selectedState, setSelectedState] = useState("All");
  const [selectedQual, setSelectedQual] = useState<QualChip>("All");
  const [selectedCategoryTab, setSelectedCategoryTab] = useState<CategoryTab>("All");
  const [sortBy, setSortBy] = useState<"latest" | "closing">("latest");

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchInput.trim().toLowerCase()), 180);
    return () => clearTimeout(t);
  }, [searchInput]);

  // Evaluate live IST lifecycle across all jobs and strip EXPIRED items from active homepage feeds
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
      (x) => x.job.category === "Admit Cards" || x.job.category === "Results"
    ).length;
    return {
      activeCount,
      newTodayCount,
      closingSoonItems,
      admitAndResults,
    };
  }, [activeWithLifecycle, nowMs]);

  const activeStates = useMemo(() => {
    return INDIAN_STATES.filter((st) => (stateCounts[st.slug] || 0) > 0 || st.slug === "all-india");
  }, [stateCounts]);

  const autocompleteMatches = useMemo(() => {
    if (searchInput.trim().length < 2) return [];
    const q = searchInput.trim().toLowerCase();
    return activeWithLifecycle
      .filter(({ job }) =>
        `${job.title} ${job.recruitmentBoard} ${job.postName} ${job.state} ${job.qualification}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 6);
  }, [activeWithLifecycle, searchInput]);

  const filteredList = useMemo(() => {
    const list = activeWithLifecycle.filter(({ job, life }) => {
      if (!matchesCategoryTab(job, selectedCategoryTab, life.isNew)) return false;
      if (selectedState !== "All" && normalizeStateName(job.state) !== selectedState) return false;
      if (!matchesQualification(job, selectedQual)) return false;
      if (debouncedQuery) {
        const hay = `${job.title} ${job.postName} ${job.recruitmentBoard} ${job.state} ${job.qualification} ${job.advtNo}`.toLowerCase();
        if (!hay.includes(debouncedQuery)) return false;
      }
      return true;
    });

    if (sortBy === "closing") {
      return [...list].sort((a, b) => (a.job.lastDateISO || "9999-12-31").localeCompare(b.job.lastDateISO || "9999-12-31"));
    }
    return list;
  }, [activeWithLifecycle, selectedCategoryTab, selectedState, selectedQual, debouncedQuery, sortBy]);

  const hasActiveFilter =
    searchInput.trim() !== "" ||
    selectedState !== "All" ||
    selectedQual !== "All" ||
    selectedCategoryTab !== "All" ||
    sortBy !== "latest";

  const resetFilters = () => {
    setSearchInput("");
    setDebouncedQuery("");
    setSelectedState("All");
    setSelectedQual("All");
    setSelectedCategoryTab("All");
    setSortBy("latest");
  };

  // Top-level active table rows for in-feed ad injection every 6th row cleanly
  const categoryOrder: JobCategory[] = CATEGORIES;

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
          <span className="text-[10px] font-bold bg-amber-50 text-[#D97706] px-2 py-1 rounded-full animate-pulse">
            Urgent
          </span>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between shadow-xs">
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-500">Admit Cards &amp; Results</div>
            <div className="text-xl font-extrabold text-[#0F2942] tabular-nums">{pulseStats.admitAndResults}</div>
          </div>
          <Link href="/#admit-cards" className="text-[10px] font-bold bg-slate-100 text-[#0F2942] px-2 py-1 rounded-full hover:bg-slate-200">
            Jump →
          </Link>
        </div>
      </section>

      {/* 2. Live Breaking Alerts Ticker (Never includes Expired jobs) */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden flex items-center text-xs sm:text-[13px]">
        <div className="bg-[#DC2626] text-white font-bold px-3 py-2 uppercase tracking-wide shrink-0 flex items-center gap-1.5">
          <Flame className="w-3.5 h-3.5" />
          <span>Live Alerts</span>
        </div>
        <div className="overflow-hidden flex-1 bg-amber-50 py-2 px-2">
          <div className="fja-ticker-track gap-6">
            {[...activeWithLifecycle.slice(0, 10), ...activeWithLifecycle.slice(0, 10)].map(({ job }, idx) => (
              <Link
                key={`${job.id}-${idx}`}
                href={`/jobs/${job.slug}`}
                className="font-bold text-[#0F2942] hover:text-[#1D4ED8] hover:underline inline-flex items-center gap-1.5"
              >
                <span className="text-[#DC2626]">•</span>
                <span>
                  [{job.state}] {job.recruitmentBoard}: {job.postName} ({job.totalVacancies})
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Closing Soon (< 48 Hours) Horizontal Scrollable Urgency Cards */}
      {pulseStats.closingSoonItems.length > 0 && (
        <section aria-label="Closing Soon Deadlines" className="bg-white border border-amber-200 rounded-xl p-3.5 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#0F2942] flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#DC2626] animate-pulse" />
              <span>Closing Soon — Apply Within 48 Hours</span>
            </h2>
            <span className="text-[11px] font-bold text-[#D97706] tabular-nums">
              {pulseStats.closingSoonItems.length} Deadlines Ending Soon
            </span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1.5 snap-x">
            {pulseStats.closingSoonItems.slice(0, 12).map(({ job, life }) => (
              <Link
                key={job.id}
                href={`/jobs/${job.slug}`}
                className="min-w-[260px] max-w-[280px] snap-start bg-amber-50/70 hover:bg-amber-100/70 border border-amber-300 rounded-xl p-3 shrink-0 flex flex-col justify-between gap-2 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold bg-[#DC2626] text-white px-2 py-0.5 rounded-full animate-pulse tabular-nums">
                    {life.badgeText}
                  </span>
                  <span className="text-[10.5px] font-bold text-slate-600">{job.state}</span>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-[#0F2942] line-clamp-1" title={job.recruitmentBoard}>
                    {job.recruitmentBoard}
                  </div>
                  <div className="text-xs font-extrabold text-[#1D4ED8] line-clamp-2 mt-0.5">{job.postName}</div>
                </div>
                <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-amber-200/80 tabular-nums">
                  <span className="font-bold text-[#059669]">{job.totalVacancies}</span>
                  <span className="font-bold text-[#DC2626]">Last: {job.lastDate}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 4. Instant Search Bar + Zero-Reload Filter Matrix */}
      <section id="latest-feed" aria-label="Search and Filters" className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-base sm:text-lg font-extrabold text-[#0F2942]">
            Active Govt Recruitment Notifications ({filteredList.length} Matching)
          </h1>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "latest" | "closing")}
            aria-label="Sort notifications"
            className="text-xs font-bold border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-[#0F2942]"
          >
            <option value="latest">Sort: Newest First</option>
            <option value="closing">Sort: Closing Soon First</option>
          </select>
        </div>

        {/* Instant Debounced Search with Autocomplete */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 relative">
          <div className="md:col-span-8 relative">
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
              placeholder="Search by exam, board, role, qualification, or state (e.g. SSC, TSPSC, Railway, 10th)..."
              className="w-full pl-10 pr-3 py-2.5 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
            />
            {showSuggestions && autocompleteMatches.length > 0 && (
              <div className="absolute z-20 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg divide-y divide-slate-100 overflow-hidden">
                {autocompleteMatches.map(({ job }) => (
                  <Link
                    key={job.id}
                    href={`/jobs/${job.slug}`}
                    className="block px-3.5 py-2 hover:bg-slate-50 text-xs"
                  >
                    <div className="font-bold text-[#0F2942] truncate">{job.postName}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {job.recruitmentBoard} · {job.state} · {job.totalVacancies}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-4">
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              aria-label="Filter by Indian State"
              className="w-full px-3 py-2.5 text-xs sm:text-sm border border-slate-300 rounded-lg bg-white font-semibold text-[#0F2942]"
            >
              <option value="All">All 28 States &amp; All India ({activeWithLifecycle.length})</option>
              {activeStates.map((st) => (
                <option key={st.slug} value={st.name}>
                  {st.name} ({stateCounts[st.slug] || 0})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Fast State Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-500 mr-1 inline-flex items-center gap-1">
            <MapPin className="w-3 h-3" /> State:
          </span>
          {PINNED_STATES.map((st) => {
            const active = selectedState === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setSelectedState(st)}
                className={`px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ${
                  active
                    ? "bg-[#0F2942] text-white border-[#0F2942]"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {st}
              </button>
            );
          })}
          <Link href="/states" className="text-xs font-bold text-[#1D4ED8] hover:underline ml-1 inline-flex items-center gap-0.5">
            Browse 28 States <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Qualification Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-500 mr-1">Qualification:</span>
          {QUALIFICATION_CHIPS.map((q) => {
            const active = selectedQual === q;
            return (
              <button
                key={q}
                type="button"
                onClick={() => setSelectedQual(q)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                  active
                    ? "bg-[#1D4ED8] text-white border-[#1D4ED8]"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {q}
              </button>
            );
          })}
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_TABS.map((tab) => {
              const active = selectedCategoryTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSelectedCategoryTab(tab)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                    active
                      ? "bg-[#059669] text-white border-[#059669]"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#DC2626] hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset All Filters
            </button>
          )}
        </div>
      </section>

      {/* 5. Mid-Page Local Daily Jobs Cross-Promo Callout Banner */}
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

      {/* 6. Categorized Active Tables (Injecting AdSlot after every 6th listing in each table) */}
      {filteredList.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
          <p className="text-sm font-bold text-slate-800">No active notifications matched your current filters.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="bg-[#0F2942] text-white font-bold text-xs px-4 py-2 rounded-lg hover:bg-[#1D4ED8] transition-colors"
          >
            Reset &amp; Show All {activeWithLifecycle.length} Active Jobs
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {categoryOrder.map((category) => {
            const catItems = filteredList.filter(({ job }) => job.category === category);
            if (catItems.length === 0) return null;

            return (
              <section
                key={category}
                id={CATEGORY_ANCHORS[category]}
                className="scroll-mt-24 bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden"
              >
                <div className="bg-[#0F2942] text-white px-4 py-3 flex items-center justify-between border-b-2 border-[#1D4ED8]">
                  <h2 className="text-sm sm:text-base font-extrabold tracking-tight">{category}</h2>
                  <span className="text-[11px] font-bold bg-white/15 text-white px-2.5 py-0.5 rounded-full tabular-nums">
                    {catItems.length} Active
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="fja-table">
                    <thead>
                      <tr>
                        <th className="w-[105px]">Post Date</th>
                        <th className="min-w-[190px] max-w-[240px]">Organization &amp; State</th>
                        <th className="min-w-[230px]">Post Name &amp; Vacancies</th>
                        <th className="min-w-[140px]">Qualification</th>
                        <th className="w-[135px]">Last Date</th>
                        <th className="w-[115px] text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {catItems.map(({ job, life }, rowIdx) => (
                        <Fragment key={job.id}>
                          <tr>
                            <td className="whitespace-nowrap font-medium text-slate-600 tabular-nums">
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-slate-400 hidden sm:inline" />
                                {job.postDate}
                              </span>
                            </td>
                            <td className="max-w-[240px]">
                              <div
                                className="font-bold text-[#0F2942] line-clamp-2 leading-snug"
                                title={job.recruitmentBoard}
                              >
                                {job.recruitmentBoard}
                              </div>
                              <div className="text-[11px] text-slate-600 mt-1">
                                <Link
                                  href={`/states/${getStateSlug(job.state)}`}
                                  className="inline-block bg-slate-100 hover:bg-amber-100 text-slate-800 font-semibold px-2 py-0.5 rounded border border-slate-200"
                                >
                                  {job.state}
                                </Link>
                              </div>
                            </td>
                            <td>
                              <div className="font-bold text-slate-900 leading-snug">
                                <Link
                                  href={`/jobs/${job.slug}`}
                                  className="text-[#1D4ED8] hover:text-[#0F2942] hover:underline"
                                >
                                  {job.postName}
                                </Link>
                                {life.isNew && (
                                  <span className="ml-1.5 inline-block text-[9.5px] font-extrabold bg-[#059669] text-white px-1.5 py-0.5 rounded align-middle">
                                    NEW
                                  </span>
                                )}
                              </div>
                              <div className="text-xs font-bold text-[#059669] mt-0.5 tabular-nums">
                                {job.totalVacancies}
                                {job.salaryText ? ` · ${job.salaryText}` : ""}
                              </div>
                            </td>
                            <td className="text-slate-700 text-xs">{job.qualification}</td>
                            <td className="whitespace-nowrap tabular-nums">
                              <div className="font-bold text-[#DC2626]">{job.lastDate}</div>
                              {life.isClosingSoon && (
                                <span className="inline-block mt-1 text-[10px] font-extrabold bg-amber-100 text-[#D97706] border border-amber-300 px-1.5 py-0.5 rounded animate-pulse">
                                  {life.badgeText}
                                </span>
                              )}
                            </td>
                            <td className="text-center whitespace-nowrap">
                              <Link
                                href={`/jobs/${job.slug}`}
                                className="inline-block bg-[#059669] hover:bg-emerald-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg transition-colors"
                              >
                                View Details
                              </Link>
                            </td>
                          </tr>
                          {(rowIdx + 1) % 6 === 0 && rowIdx + 1 < catItems.length && (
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
            );
          })}
        </div>
      )}

      {/* 7. Built-In Interactive Student Tools */}
      <StudentToolsWidget />

      <AdSlot placement="multiplex" />
    </div>
  );
}
