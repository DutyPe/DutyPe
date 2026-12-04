import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, Briefcase, CheckCircle2, FileText, Gift, GraduationCap, IndianRupee, MapPin, PhoneCall, ShieldAlert } from "lucide-react";
import { getAllDirectJobs, getDirectJobBySlug, SITE_URL } from "@/lib/alert-jobs";
import { evaluateJobLifecycle } from "@/lib/lifecycle";
import { AdSlot } from "@/components/AdSlot";
import { DetailCommunityAlertRow, DetailHeroActions } from "@/components/DetailStatusControls";

interface Props {
  params: { slug: string };
}

export function generateStaticParams() {
  return getAllDirectJobs().map((j) => ({ slug: j.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const job = getDirectJobBySlug(params.slug);
  if (!job) return { title: "Job Not Found" };
  return {
    title: `${job.companyName} — ${job.postName} (${job.location})`,
    description: `Direct HR Job at ${job.companyName} in ${job.location}. Salary: ${job.salaryPill}. Vacancies: ${job.totalVacancies}. Call HR directly with Zero Fees.`,
    alternates: { canonical: `${SITE_URL}/jobs/${job.slug}` }
  };
}

export default function DirectJobDetailPage({ params }: Props) {
  const job = getDirectJobBySlug(params.slug);
  if (!job) notFound();

  const related = getAllDirectJobs()
    .filter(
      (x) =>
        x.slug !== job.slug &&
        x.state === job.state &&
        !evaluateJobLifecycle(x.postDateISO, x.lastDateISO, undefined).isExpired
    )
    .slice(0, 6);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: `${job.companyName} hiring ${job.postName} at ${job.location}. Salary: ${job.salaryPill}.`,
    datePosted: job.postDateISO,
    employmentType: "FULL_TIME",
    hiringOrganization: { "@type": "Organization", name: job.companyName },
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressLocality: job.location, addressRegion: job.state, addressCountry: "IN" }
    }
  };

  return (
    <article className="space-y-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="flex items-center justify-between text-xs">
        <Link href="/" className="inline-flex items-center gap-1 font-bold text-[#046BD2] hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to All Direct HR Jobs
        </Link>
        <span className="font-bold text-slate-600">{job.state}</span>
      </div>

      {/* Modern Verified Direct HR Template */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="bg-[#0F2942] text-white rounded-xl p-4 text-center">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-1 flex items-center justify-center gap-1">
            <BadgeCheck className="w-4 h-4 text-[#059669]" /> {job.companyName} — Direct Recruitment 2026
          </div>
          <h1 className="text-lg sm:text-2xl font-extrabold leading-snug">
            {job.postName} — <span className="text-amber-300">{job.salaryPill}</span>
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-xs tabular-nums">
            <span className="bg-white/15 px-2.5 py-0.5 rounded-full font-semibold">{job.location}</span>
            <span className="bg-[#059669] px-2.5 py-0.5 rounded-full font-bold">Vacancies: {job.totalVacancies}</span>
            <span className="bg-[#1D4ED8] px-2.5 py-0.5 rounded-full font-bold">{job.experiencePill}</span>
          </div>
        </div>

        <DetailHeroActions
          title={`${job.companyName} - ${job.postName}`}
          shareUrl={`${SITE_URL}/jobs/${job.slug}`}
          postDateISO={job.postDateISO}
          lastDateISO={job.lastDateISO}
          hrPhone={job.hrPhone}
          mode="direct"
        />

        {/* Core Summary Table */}
        <table className="aj-t2-table border border-slate-200">
          <tbody>
            <tr><th>Company Name</th><td className="font-extrabold text-[#0B2340]">{job.companyName}</td></tr>
            <tr><th>Work Type</th><td>{job.workType}</td></tr>
            <tr><th>Department</th><td>{job.department}</td></tr>
            <tr><th>Post Name</th><td className="font-bold">{job.postName}</td></tr>
            <tr><th>Job Location</th><td className="font-semibold text-red-700">{job.location} ({job.state})</td></tr>
            <tr><th>Total Vacancies</th><td className="font-bold text-emerald-700">{job.totalVacancies}</td></tr>
            <tr><th>Employment Type</th><td>{job.employmentType}</td></tr>
            <tr><th>Who Can Apply</th><td>{job.whoCanApply}</td></tr>
          </tbody>
        </table>

        {/* Zero Fee Safety Banner */}
        <div className="bg-[#FFF8E1] border border-amber-300 rounded-lg p-3 text-xs sm:text-[13px] flex items-center gap-2.5">
          <ShieldAlert className="w-5 h-5 text-[#E65100] shrink-0" />
          <div>
            <strong className="text-[#E65100]">100% Free Direct Joining:</strong> This recruitment has{" "}
            <strong>NO APPLICATION FEES</strong>. Never pay any agent or consultancy for interview or gate entry.
          </div>
        </div>

        {/* Direct HR Call Card */}
        <section className="bg-white border-2 border-emerald-500 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              📞 Direct HR Contact &amp; Interview Apply
            </div>
            <div className="text-lg font-extrabold text-[#0B2340] mt-0.5">
              {job.hrPhone ? `+91 ${job.hrPhone}` : "Direct Walk-in / DutyPe Instant Apply"}
            </div>
            <div className="text-xs text-slate-600">Call between 10:00 AM – 5:00 PM (Monday–Saturday)</div>
          </div>
          <div className="flex flex-wrap gap-2">
            {job.hrPhone && (
              <a
                href={`tel:+91${job.hrPhone}`}
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-lg transition-colors"
              >
                <PhoneCall className="w-4 h-4" /> Call HR Now
              </a>
            )}
            <a
              href="https://dutype.in/worker"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#0B2340] hover:bg-blue-900 text-[#FFD54F] font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-lg transition-colors"
            >
              <Briefcase className="w-4 h-4" /> Apply via DutyPe App
            </a>
          </div>
        </section>

        {/* Outstream Video Ad inside Detail Flow */}
        <AdSlot placement="video" />

        {/* 2-Column Info Cards (.aj-t2-columns) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-xs">
            <h2 className="text-sm font-extrabold text-[#0B2340] mb-2 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-blue-600" /> Qualification Required
            </h2>
            <ul className="list-disc pl-5 text-xs sm:text-[13px] space-y-1 text-slate-700">
              {(job.qualificationItems.length ? job.qualificationItems : ["10th / 12th / ITI / Diploma Eligible"]).map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-xs">
            <h2 className="text-sm font-extrabold text-[#0B2340] mb-2 flex items-center gap-1.5">
              <IndianRupee className="w-4 h-4 text-emerald-600" /> Salary &amp; Duty Timings
            </h2>
            <ul className="list-disc pl-5 text-xs sm:text-[13px] space-y-1 text-slate-700">
              {job.salaryAndDuty.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          </div>

          <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-xs">
            <h2 className="text-sm font-extrabold text-[#0B2340] mb-2 flex items-center gap-1.5">
              <Gift className="w-4 h-4 text-amber-600" /> Company Benefits
            </h2>
            <ul className="list-disc pl-5 text-xs sm:text-[13px] space-y-1 text-slate-700">
              {job.benefits.map((b, i) => <li key={i}>{b}</li>)}
            </ul>
          </div>

          <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-xs">
            <h2 className="text-sm font-extrabold text-[#0B2340] mb-2 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-purple-600" /> Documents Required
            </h2>
            <ul className="list-disc pl-5 text-xs sm:text-[13px] space-y-1 text-slate-700">
              {job.documentsRequired.map((d, i) => <li key={i}>{d}</li>)}
            </ul>
          </div>

          <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-xs">
            <h2 className="text-sm font-extrabold text-[#0B2340] mb-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-teal-600" /> Selection Process
            </h2>
            <ul className="list-disc pl-5 text-xs sm:text-[13px] space-y-1 text-slate-700">
              {job.selectionProcess.map((p, i) => <li key={i}>{p}</li>)}
            </ul>
          </div>

          <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-xs">
            <h2 className="text-sm font-extrabold text-[#0B2340] mb-2 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-red-600" /> Interview Venue &amp; Dates
            </h2>
            <ul className="list-disc pl-5 text-xs sm:text-[13px] space-y-1 text-slate-700">
              {job.interviewDetails.map((iv, i) => <li key={i}>{iv}</li>)}
            </ul>
          </div>
        </div>

        <AdSlot placement="infeed" />

        <table className="aj-t2-table border border-slate-200">
          <tbody>
            <DetailCommunityAlertRow />
          </tbody>
        </table>
      </div>

      {/* Similar Active Jobs */}
      {related.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <h2 className="text-sm sm:text-base font-extrabold text-[#0F2942]">
            Similar Active Direct HR Jobs in {job.state}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {related.map((rel) => (
              <Link
                key={rel.id}
                href={`/jobs/${rel.slug}`}
                className="p-3 rounded-lg border border-slate-200 hover:border-blue-500 hover:bg-blue-50/40 transition-colors"
              >
                <div className="text-[11px] font-bold text-slate-500 uppercase">{rel.companyName}</div>
                <div className="text-xs font-extrabold text-[#0B2340] line-clamp-2 mt-0.5">{rel.postName}</div>
                <div className="mt-1.5 flex items-center justify-between text-[11px]">
                  <span className="font-bold text-emerald-700">{rel.salaryPill}</span>
                  <span className="text-slate-600">{rel.location}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <AdSlot placement="multiplex" />
    </article>
  );
}
