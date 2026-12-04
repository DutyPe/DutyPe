"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, Clock, Filter, Search, RotateCcw } from "lucide-react";
import { JobAlert } from "@/types/job";
import { evaluateJobLifecycle } from "@/lib/lifecycle";
import { AdSlot } from "@/components/AdSlot";

interface StateJobsClientProps {
  stateName: string;
  jobs: JobAlert[];
}

const QUAL_OPTIONS = ["All", "10th", "12th", "Graduate", "ITI/Diploma"] as const;

export function StateJobsClient({ stateName, jobs }: StateJobsClientProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [query, setQuery] = useState("");
  const [qual, setQual] = useState<(typeof QUAL_OPTIONS)[number]>("All");

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs
      .map((job) => ({
        job,
        life: evaluateJobLifecycle(job.postDateISO, job.lastDateISO, job.lastDate, nowMs),
      }))
      .filter(({ job, life }) => {
        if (life.isExpired) return false;
        if (qual !== "All") {
          const tags = (job.qualificationTags || []).map((t) => t.toLowerCase());
          const text = (job.qualification || "").toLowerCase();
          if (qual === "10th" && !tags.some((t) => t.includes("10")) && !text.includes("10th") && !text.includes("ssc")) {
            return false;
          }
          if (qual === "12th" && !tags.some((t) => t.includes("12")) && !text.includes("12th") && !text.includes("inter")) {
            return false;
          }
          if (qual === "Graduate" && !tags.some((t) => t.includes("graduate")) && !text.includes("graduate") && !text.includes("degree")) {
            return false;
          }
          if (qual === "ITI/Diploma" && !tags.some((t) => t.includes("iti") || t.includes("diploma")) && !text.includes("iti") && !text.includes("diploma")) {
            return false;
          }
        }
        if (q) {
          const hay = `${job.title} ${job.postName} ${job.recruitmentBoard} ${job.qualification} ${job.advtNo}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [jobs, query, qual, nowMs]);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-2.5 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${stateName} notifications by board, post, or qualification...`}
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-slate-500 mr-0.5" />
          {QUAL_OPTIONS.map((qOpt) => (
            <button
              key={qOpt}
              type="button"
              onClick={() => setQual(qOpt)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                qual === qOpt
                  ? "bg-[#0F2942] text-white border-[#0F2942]"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {qOpt}
            </button>
          ))}
          {(query || qual !== "All") && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setQual("All");
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#DC2626] hover:underline ml-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-xs sm:text-sm text-slate-700 space-y-2">
          <p className="font-bold">No active state-specific notifications matched in {stateName} right now.</p>
          <p>
            You can also browse{" "}
            <Link href="/states/all-india" className="text-[#1D4ED8] font-bold underline">
              All India Central Govt, Railway &amp; Bank Jobs
            </Link>{" "}
            applicable in {stateName}.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="fja-table">
              <thead>
                <tr>
                  <th className="w-[100px]">Post Date</th>
                  <th className="min-w-[180px] max-w-[240px]">Board / Organisation</th>
                  <th className="min-w-[235px]">Post Name &amp; Vacancies</th>
                  <th className="min-w-[140px]">Qualification</th>
                  <th className="w-[130px]">Last Date</th>
                  <th className="w-[110px] text-center">Details</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(({ job, life }, idx) => (
                  <Fragment key={job.id}>
                    <tr>
                      <td className="whitespace-nowrap text-slate-600 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400 hidden sm:inline" />
                          {job.postDate}
                        </span>
                      </td>
                      <td className="max-w-[240px]">
                        <div className="font-bold text-[#0F2942] line-clamp-2" title={job.recruitmentBoard}>
                          {job.recruitmentBoard}
                        </div>
                      </td>
                      <td>
                        <Link href={`/jobs/${job.slug}`} className="font-bold text-[#1D4ED8] hover:text-[#DC2626] hover:underline">
                          {job.postName}
                        </Link>
                        {life.isNew && (
                          <span className="ml-1.5 inline-block text-[9.5px] font-extrabold bg-[#059669] text-white px-1.5 py-0.5 rounded">
                            NEW
                          </span>
                        )}
                        <div className="text-xs font-bold text-[#059669] mt-0.5 tabular-nums">{job.totalVacancies}</div>
                      </td>
                      <td className="text-xs text-slate-700">{job.qualification}</td>
                      <td className="whitespace-nowrap tabular-nums">
                        <div className="font-bold text-[#DC2626] inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 hidden sm:inline" />
                          {job.lastDate}
                        </div>
                        {life.isClosingSoon && (
                          <div className="text-[10px] font-bold bg-amber-100 text-[#D97706] px-1.5 py-0.5 rounded mt-1 inline-block">
                            {life.badgeText}
                          </div>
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
                    {(idx + 1) % 6 === 0 && idx + 1 < filtered.length && (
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
        </div>
      )}

      <AdSlot placement="video" />
      <AdSlot placement="multiplex" />
    </div>
  );
}
