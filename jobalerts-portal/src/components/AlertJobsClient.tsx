"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  BadgeCheck,
  Briefcase,
  Building2,
  ExternalLink,
  Eye,
  Flame,
  IndianRupee,
  MapPin,
  PhoneCall,
  RotateCcw,
  Search,
} from "lucide-react";
import type { DirectAlertJob } from "@/lib/alert-jobs";
import { evaluateJobLifecycle, isTodayInIst } from "@/lib/lifecycle";
import { AdSlot } from "@/components/AdSlot";

interface AlertJobsClientProps {
  jobs: DirectAlertJob[];
  states: string[];
}

const QUICK_CHIPS = [
  "All",
  "10th Pass",
  "12th Pass",
  "ITI / Diploma",
  "Fresher",
  "Apprentice",
  "ON Roll",
  "Female",
] as const;

export function AlertJobsClient({ jobs, states }: AlertJobsClientProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [chip, setChip] = useState<string>("All");
  const [stateFilter, setStateFilter] = useState<string>("All");

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchInput.trim().toLowerCase()), 180);
    return () => clearTimeout(t);
  }, [searchInput]);

  const activeJobs = useMemo(() => {
    return jobs
      .map((job) => ({
        job,
        life: evaluateJobLifecycle(job.postDateISO, job.lastDateISO, undefined, nowMs),
      }))
      .filter((x) => !x.life.isExpired);
  }, [jobs, nowMs]);

  const autocompleteMatches = useMemo(() => {
    if (searchInput.trim().length < 2) return [];
    const q = searchInput.trim().toLowerCase();
    return activeJobs
      .filter(({ job }) =>
        `${job.companyName} ${job.postName} ${job.location} ${job.state}`.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [activeJobs, searchInput]);

  const filtered = useMemo(() => {
    return activeJobs.filter(({ job }) => {
      if (stateFilter !== "All" && job.state !== stateFilter) return false;
      if (chip !== "All") {
        const hay = `${job.categories.join(" ")} ${job.employmentType} ${job.qualificationItems.join(" ")} ${job.title}`.toLowerCase();
        if (chip === "10th Pass" && !/10th/.test(hay)) return false;
        if (chip === "12th Pass" && !/12th/.test(hay)) return false;
        if (chip === "ITI / Diploma" && !/\biti\b|diploma/.test(hay)) return false;
        if (chip === "Fresher" && !/fresher/.test(hay)) return false;
        if (chip === "Apprentice" && !/apprentice/.test(hay)) return false;
        if (chip === "ON Roll" && !/on\s*roll|permanent|company payroll/.test(hay)) return false;
        if (chip === "Female" && !/female/.test(`${hay} ${job.whoCanApply}`.toLowerCase())) return false;
      }
      if (debouncedQuery) {
        const text = `${job.companyName} ${job.postName} ${job.location} ${job.state} ${job.workType}`.toLowerCase();
        if (!text.includes(debouncedQuery)) return false;
      }
      return true;
    });
  }, [activeJobs, debouncedQuery, chip, stateFilter]);

  const newTodayCount = useMemo(
    () => activeJobs.filter(({ job }) => isTodayInIst(job.postDateISO, nowMs)).length,
    [activeJobs, nowMs]
  );
  const directHrCount = useMemo(
    () => activeJobs.filter(({ job }) => Boolean(job.hrPhone)).length,
    [activeJobs]
  );

  return (
    <div className="space-y-4">
      {/* 1. Live Pulse Bar */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between shadow-xs">
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-500">Active HR Jobs</div>
            <div className="text-xl font-extrabold text-[#0F2942] tabular-nums">{activeJobs.length}</div>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-blue-50 text-[#1D4ED8] px-2 py-1 rounded-full">
            <Activity className="w-3 h-3" /> Live
          </span>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between shadow-xs">
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-500">New Today (IST)</div>
            <div className="text-xl font-extrabold text-[#059669] tabular-nums">{newTodayCount}</div>
          </div>
          <span className="text-[10px] font-bold bg-emerald-50 text-[#059669] px-2 py-1 rounded-full">Fresh</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between shadow-xs">
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-500">Direct HR Call</div>
            <div className="text-xl font-extrabold text-[#059669] tabular-nums">{directHrCount}</div>
          </div>
          <span className="text-[10px] font-bold bg-emerald-50 text-[#059669] px-2 py-1 rounded-full">0% Fee</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between shadow-xs">
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-500">Industrial Hubs</div>
            <div className="text-xl font-extrabold text-[#0F2942] tabular-nums">{states.length}</div>
          </div>
          <span className="text-[10px] font-bold bg-slate-100 text-[#0F2942] px-2 py-1 rounded-full">Pan-India</span>
        </div>
      </section>

      {/* 2. Hero Banner */}
      <section className="bg-[#0F2942] text-white rounded-xl p-4 sm:p-5 border border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1 bg-[#059669] text-white text-[10.5px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            <Flame className="w-3 h-3" /> {activeJobs.length} Verified Direct HR Openings
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold mt-2 tracking-tight">
            Verified Direct HR Company &amp; Plant Jobs
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
            Call company HR directly for Helper, CNC Operator, Machine Operator, ITI Trainee, Diploma, Store Keeper &amp; Warehouse roles. 100% Free Joining.
          </p>
        </div>
        <a
          href="https://dutype.in/employer"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-[#0F2942] font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-lg shrink-0 transition-colors"
        >
          <span>Hire Staff on DutyPe.in</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </section>

      {/* 3. Instant Autocomplete Search & Filters */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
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
              placeholder="Search company, role (ITI, CNC, Helper), or city (Sanand, Noida, Pune)..."
              className="w-full pl-10 pr-3 py-2.5 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]"
            />
            {showSuggestions && autocompleteMatches.length > 0 && (
              <div className="absolute z-20 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg divide-y divide-slate-100 overflow-hidden">
                {autocompleteMatches.map(({ job }) => (
                  <Link key={job.id} href={`/jobs/${job.slug}`} className="block px-3.5 py-2 hover:bg-slate-50 text-xs">
                    <div className="font-bold text-[#0F2942] truncate">{job.postName}</div>
                    <div className="text-[11px] text-slate-500 truncate">{job.companyName} · {job.salaryPill} · {job.location}</div>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <div className="md:col-span-4">
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              aria-label="Filter by State"
              className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#0F2942] bg-white"
            >
              <option value="All">All Industrial Hubs ({activeJobs.length})</option>
              {states.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_CHIPS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setChip(c)}
                className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                  chip === c
                    ? "bg-[#0F2942] text-white border-[#0F2942]"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          {(searchInput || chip !== "All" || stateFilter !== "All") && (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setDebouncedQuery("");
                setChip("All");
                setStateFilter("All");
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#DC2626] hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Filters
            </button>
          )}
        </div>
      </section>

      {/* 4. Mid-Page Local Daily Work Cross-Promo Banner */}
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

      {/* 5. Verified HR Job Cards Grid (In-Feed Ad injected after EVERY 6th job card) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.slice(0, 60).map(({ job, life }, idx) => (
          <Fragment key={job.id}>
            <article className="aj-final-card">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-[#059669] border border-emerald-200 text-[10.5px] font-bold px-2 py-0.5 rounded-full">
                    <BadgeCheck className="w-3.5 h-3.5 text-[#1D4ED8]" /> Verified HR
                  </span>
                  {life.isNew ? (
                    <span className="bg-[#059669] text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">NEW</span>
                  ) : life.isClosingSoon ? (
                    <span className="bg-[#DC2626] text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full animate-pulse">
                      {life.badgeText}
                    </span>
                  ) : (
                    <span className="text-[10.5px] font-bold text-slate-500 tabular-nums">{job.postDate}</span>
                  )}
                </div>

                <div className="flex items-center gap-2 min-w-0 mb-1.5">
                  <div className="w-7 h-7 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4 text-[#0F2942]" />
                  </div>
                  <h3 className="text-xs font-extrabold text-slate-700 uppercase line-clamp-2" title={job.companyName}>
                    {job.companyName}
                  </h3>
                </div>

                <h2 className="text-sm sm:text-[15px] font-extrabold text-[#0F2942] leading-snug line-clamp-2 mb-2">
                  {job.postName}
                </h2>

                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-2.5">
                  <MapPin className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
                  <span className="truncate">{job.location} ({job.state})</span>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-3">
                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-[#059669] border border-emerald-200 text-[11px] font-extrabold px-2.5 py-1 rounded-full tabular-nums">
                    <IndianRupee className="w-3 h-3" /> {job.salaryPill}
                  </span>
                  <span className="inline-flex items-center gap-1 bg-slate-100 text-[#0F2942] border border-slate-200 text-[11px] font-bold px-2.5 py-1 rounded-full">
                    <Briefcase className="w-3 h-3" /> {job.experiencePill}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {job.hrPhone && (
                  <a
                    href={`tel:+91${job.hrPhone}`}
                    className="inline-flex items-center justify-center gap-1 bg-[#059669] hover:bg-emerald-700 text-white font-bold text-xs px-3 py-2.5 rounded-lg transition-colors shrink-0"
                  >
                    <PhoneCall className="w-3.5 h-3.5" /> Call HR
                  </a>
                )}
                <Link
                  href={`/jobs/${job.slug}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#1D4ED8] hover:bg-[#0F2942] text-white font-bold text-xs py-2.5 px-3 rounded-lg transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Apply Now</span>
                </Link>
              </div>
            </article>

            {(idx + 1) % 6 === 0 && (
              <div className="col-span-full">
                <AdSlot placement={(idx + 1) % 12 === 0 ? "video" : "infeed"} />
              </div>
            )}
          </Fragment>
        ))}
      </div>

      <AdSlot placement="multiplex" />
    </div>
  );
}
