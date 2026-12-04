import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, ExternalLink, FileText, Globe, CheckCircle2 } from "lucide-react";
import { getAllGovtJobs, getGovtJobBySlug, SITE_URL } from "@/lib/govt-jobs";
import { evaluateJobLifecycle } from "@/lib/lifecycle";
import { AdSlot } from "@/components/AdSlot";
import { DetailCommunityAlertRow, DetailHeroActions } from "@/components/DetailStatusControls";

interface Props {
  params: { slug: string };
}

export function generateStaticParams() {
  return getAllGovtJobs().map((j) => ({ slug: j.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const job = getGovtJobBySlug(params.slug);
  if (!job) return { title: "Job Not Found" };
  return {
    title: `${job.title} — Dates, Vacancies, Fee & Official Link`,
    description: job.summary,
    alternates: { canonical: `${SITE_URL}/jobs/${job.slug}` }
  };
}

export default function GovtJobDetailPage({ params }: Props) {
  const job = getGovtJobBySlug(params.slug);
  if (!job) notFound();

  const related = getAllGovtJobs()
    .filter(
      (x) =>
        x.slug !== job.slug &&
        x.section === job.section &&
        !evaluateJobLifecycle(x.postDateISO, x.lastDateISO, x.lastDate).isExpired
    )
    .slice(0, 6);

  const primaryApply =
    job.importantLinks.find((l) => /apply|registration|online/i.test(l.label))?.url ||
    job.importantLinks[0]?.url ||
    job.sourceUrl ||
    "https://jobs.dutype.in";
  const primaryPdf =
    job.importantLinks.find((l) => /pdf|notification|notice/i.test(l.label) || l.url.toLowerCase().includes(".pdf"))?.url ||
    primaryApply;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.summary,
    datePosted: job.postDateISO,
    employmentType: "FULL_TIME",
    hiringOrganization: { "@type": "Organization", name: job.organization },
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressRegion: job.location, addressCountry: "IN" }
    }
  };

  return (
    <article className="space-y-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="flex items-center justify-between text-xs">
        <Link href="/" className="inline-flex items-center gap-1 font-bold text-[#046BD2] hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to All GovtJobAlerts
        </Link>
        <span className="font-bold text-slate-600">{job.section}</span>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="bg-[#0F2942] text-white p-4 sm:p-5 border-b-4 border-[#1D4ED8]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1">
            {job.organization} · {job.location}
          </div>
          <h1 className="text-lg sm:text-2xl font-extrabold leading-snug">{job.title}</h1>
          <div className="mt-2.5 flex flex-wrap gap-2 text-xs tabular-nums">
            <span className="bg-white/15 px-2.5 py-0.5 rounded-full font-semibold">Post Date: {job.postDate}</span>
            <span className="bg-[#DC2626] px-2.5 py-0.5 rounded-full font-bold">Last Date: {job.lastDate}</span>
            <span className="bg-[#059669] px-2.5 py-0.5 rounded-full font-bold">{job.totalVacancies}</span>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-5">
          <DetailHeroActions
            title={job.title}
            shareUrl={`${SITE_URL}/jobs/${job.slug}`}
            postDateISO={job.postDateISO}
            lastDateISO={job.lastDateISO}
            lastDateText={job.lastDate}
            applyOnlineUrl={primaryApply}
            pdfUrl={primaryPdf}
            mode="govt"
          />

          <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            {job.summary}
          </p>

          {/* Overview Key-Value Table */}
          {Object.keys(job.overview).length > 0 && (
            <section className="border border-slate-300 rounded-lg overflow-hidden">
              <div className="bg-[#046BD2] text-white px-3 py-2 font-extrabold text-sm">Recruitment Overview</div>
              <table className="jao-table">
                <tbody>
                  {Object.entries(job.overview).map(([k, v]) => (
                    <tr key={k}>
                      <td className="font-bold text-[#0A2540] w-2/5">{k}</td>
                      <td>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {/* Dates & Application Fee */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section className="border border-slate-300 rounded-lg overflow-hidden">
              <div className="bg-[#0A2540] text-white px-3 py-2 font-extrabold text-sm flex items-center gap-1.5">
                <Calendar className="w-4 h-4" /> Important Dates
              </div>
              <table className="jao-table">
                <tbody>
                  {(job.importantDates.length > 0
                    ? job.importantDates
                    : [
                        { event: "Published Date", date: job.postDate },
                        { event: "Last Date", date: job.lastDate }
                      ]
                  ).map((d, i) => (
                    <tr key={i}>
                      <td className="font-bold text-slate-800">{d.event}</td>
                      <td className="font-semibold text-red-700">{d.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="border border-slate-300 rounded-lg overflow-hidden">
              <div className="bg-[#0A2540] text-white px-3 py-2 font-extrabold text-sm flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Application Fee
              </div>
              <table className="jao-table">
                <tbody>
                  {(job.applicationFee.length > 0
                    ? job.applicationFee
                    : [{ category: "Application Fee", amount: "As per Official Notification PDF" }]
                  ).map((f, i) => (
                    <tr key={i}>
                      <td className="font-bold text-slate-800">{f.category}</td>
                      <td>{f.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>

          {/* Outstream Video Ad between Info & Links */}
          <AdSlot placement="video" />

          {/* Vacancy Breakdown Tables */}
          {job.vacancyTables.map((tbl, tIdx) => (
            <section key={tIdx} className="border border-slate-300 rounded-lg overflow-hidden">
              <div className="bg-[#0A2540] text-white px-3 py-2 font-extrabold text-sm">
                Vacancy &amp; Category-Wise Breakdown
              </div>
              <div className="overflow-x-auto">
                <table className="jao-table">
                  <thead>
                    <tr>
                      {tbl.headers.map((h, hi) => (
                        <th key={hi}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tbl.rows.map((r, ri) => (
                      <tr key={ri}>
                        {r.map((cell, ci) => (
                          <td key={ci}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}

          {/* Important Official Links */}
          <section className="border-2 border-[#046BD2] rounded-lg overflow-hidden">
            <div className="bg-[#046BD2] text-white px-3 py-2.5 font-extrabold text-sm text-center uppercase">
              Direct Important Links — {job.organization}
            </div>
            <table className="jao-table">
              <tbody>
                {(job.importantLinks.length > 0
                  ? job.importantLinks
                  : [{ label: "Check Details / Notification", url: job.sourceUrl || "https://jobs.dutype.in" }]
                ).map((lnk, i) => (
                  <tr key={i}>
                    <td className="font-extrabold text-[#0F2942] w-1/2">{lnk.label}</td>
                    <td className="text-center">
                      <a
                        href={lnk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-extrabold text-[#1D4ED8] hover:text-[#DC2626] underline"
                      >
                        {lnk.url.toLowerCase().includes(".pdf") ? <FileText className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
                        <span>Open Link</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </td>
                  </tr>
                ))}
                <DetailCommunityAlertRow />
              </tbody>
            </table>
          </section>

          <AdSlot placement="infeed" />
        </div>
      </div>

      {related.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="bg-[#0F2942] text-white px-4 py-2.5 font-extrabold text-sm">Similar Active Jobs in {job.section}</div>
          <ul className="divide-y divide-slate-200 text-xs sm:text-sm">
            {related.map((r) => (
              <li key={r.id} className="px-3 py-2 hover:bg-blue-50">
                <Link href={`/jobs/${r.slug}`} className="font-bold text-[#046BD2] hover:underline flex justify-between gap-2">
                  <span>{r.title}</span>
                  <span className="text-red-700 shrink-0">{r.lastDate}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <AdSlot placement="multiplex" />
    </article>
  );
}
