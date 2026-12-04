import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  Globe,
  Calendar,
  IndianRupee,
  Users,
  CheckCircle2,
  ClipboardList,
  HelpCircle
} from "lucide-react";
import {
  buildJobPostingJsonLd,
  CATEGORY_ANCHORS,
  getAllJobs,
  getJobBySlug,
  getJobFaqs,
  getRelatedJobs,
  SITE_URL
} from "@/lib/jobs";
import { getStateSlug } from "@/lib/states";
import { evaluateJobLifecycle } from "@/lib/lifecycle";
import { AdSlot } from "@/components/AdSlot";
import { DetailCommunityAlertRow, DetailHeroActions } from "@/components/DetailStatusControls";

interface JobDetailPageProps {
  params: { slug: string };
}

export function generateStaticParams() {
  return getAllJobs().map((job) => ({
    slug: job.slug
  }));
}

export function generateMetadata({ params }: JobDetailPageProps): Metadata {
  const job = getJobBySlug(params.slug);
  if (!job) {
    return {
      title: "Notification Not Found"
    };
  }

  const title = `${job.title} – Apply Online, Last Date ${job.lastDate}, Fee & PDF (${job.totalVacancies})`;
  const description = `${job.recruitmentBoard} (${job.state}) ${job.postName} – ${job.totalVacancies}. Qualification: ${job.qualification}. Last Date: ${job.lastDate}. Check dates, fee, age limit & direct Apply Online link.`;

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}/jobs/${job.slug}`
    },
    openGraph: {
      type: "article",
      url: `${SITE_URL}/jobs/${job.slug}`,
      title,
      description,
      siteName: "DutyPe Job Alerts",
      images: [{ url: "/dutype-logo.webp", width: 512, height: 512, alt: job.shortBoard }]
    }
  };
}

export default function JobDetailPage({ params }: JobDetailPageProps) {
  const job = getJobBySlug(params.slug);
  if (!job) {
    notFound();
  }

  const relatedJobs = getRelatedJobs(job, 16)
    .filter((rel) => !evaluateJobLifecycle(rel.postDateISO, rel.lastDateISO, rel.lastDate).isExpired)
    .slice(0, 8);
  const jobPostingLd = buildJobPostingJsonLd(job);
  const faqs = getJobFaqs(job);
  const stateSlug = getStateSlug(job.state);

  const extraJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: job.state, item: `${SITE_URL}/states/${stateSlug}` },
          { "@type": "ListItem", position: 3, name: job.postName, item: `${SITE_URL}/jobs/${job.slug}` }
        ]
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer
          }
        }))
      }
    ]
  };

  return (
    <article className="space-y-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(extraJsonLd) }} />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-slate-600 flex flex-wrap items-center gap-1.5">
        <Link href="/" className="text-[#1D4ED8] font-bold hover:underline inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          Home
        </Link>
        <span>/</span>
        <Link href={`/states/${stateSlug}`} className="text-[#1D4ED8] font-bold hover:underline">
          {job.state}
        </Link>
        <span>/</span>
        <Link href={`/#${CATEGORY_ANCHORS[job.category]}`} className="text-[#1D4ED8] font-bold hover:underline">
          {job.category}
        </Link>
        <span>/</span>
        <span className="text-slate-800 font-semibold">{job.recruitmentBoard}</span>
      </nav>

      {/* Main Card */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="bg-[#0F2942] text-white px-4 py-4 border-b-4 border-[#1D4ED8]">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold mb-2">
            <span className="bg-[#1D4ED8] text-white px-2.5 py-0.5 rounded-full uppercase">{job.category}</span>
            <Link href={`/states/${stateSlug}`} className="bg-amber-400 text-[#0F2942] px-2.5 py-0.5 rounded-full hover:bg-amber-300">
              {job.state}
            </Link>
            <span className="text-slate-300">Advt No: {job.advtNo}</span>
          </div>
          <div className="text-xs font-bold text-amber-300 mb-1">{job.recruitmentBoard}</div>
          <h1 className="text-lg sm:text-2xl font-extrabold leading-snug">{job.title}</h1>
          <p className="text-xs text-slate-200 mt-2 tabular-nums">
            Post Date: <strong>{job.postDate}</strong> · Updated: <strong>{job.updatedDate}</strong> · Total Vacancies:{" "}
            <strong className="bg-[#059669] text-white px-2 py-0.5 rounded-full ml-1">{job.totalVacancies}</strong>
          </p>
        </div>

        <div className="p-4 sm:p-5 space-y-5">
          {/* Dynamic IST Lifecycle Banner + Top CTA Row + Sticky Mobile Bar */}
          <DetailHeroActions
            title={job.title}
            shareUrl={`${SITE_URL}/jobs/${job.slug}`}
            postDateISO={job.postDateISO}
            lastDateISO={job.lastDateISO}
            lastDateText={job.lastDate}
            applyOnlineUrl={job.importantLinks.applyOnline}
            pdfUrl={job.importantLinks.officialNotificationPdf}
            mode="govt"
          />

          {/* Brief Highlight Summary */}
          <section className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs sm:text-[13px] leading-relaxed">
            <h2 className="text-[#0F2942] font-extrabold text-sm mb-1">
              Overview — {job.recruitmentBoard}
            </h2>
            <p className="text-slate-800">{job.summary}</p>
            <div className="mt-3 pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 font-bold text-[#0F2942] tabular-nums">
              <div>Post: {job.postName}</div>
              <div>Qualification: {job.qualification}</div>
              <div>Salary: {job.salaryText || "As per Official Pay Scale"}</div>
              <div className="text-[#DC2626]">Last Date: {job.lastDate}</div>
            </div>
          </section>

          {/* Important Dates & Application Fee */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section className="border border-slate-300 rounded-lg overflow-hidden">
              <div className="bg-[#0A2540] text-white px-3 py-2 font-extrabold text-sm flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                <span>Important Dates</span>
              </div>
              <table className="fja-table">
                <tbody>
                  <tr>
                    <td className="font-bold text-slate-800 w-1/2">Notification Date</td>
                    <td>{job.importantDates.notificationDate}</td>
                  </tr>
                  <tr>
                    <td className="font-bold text-slate-800">Apply Start Date</td>
                    <td>{job.importantDates.applyStartDate}</td>
                  </tr>
                  <tr>
                    <td className="font-bold text-fja-red">Last Date to Apply</td>
                    <td className="font-extrabold text-fja-red">{job.importantDates.lastDate}</td>
                  </tr>
                  <tr>
                    <td className="font-bold text-slate-800">Fee Payment Last Date</td>
                    <td>{job.importantDates.feeLastDate}</td>
                  </tr>
                  <tr>
                    <td className="font-bold text-slate-800">Exam / Interview Date</td>
                    <td>{job.importantDates.examDate}</td>
                  </tr>
                  {job.importantDates.admitCardDate && (
                    <tr>
                      <td className="font-bold text-slate-800">Admit Card Release</td>
                      <td>{job.importantDates.admitCardDate}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </section>

            <section className="border border-slate-300 rounded-lg overflow-hidden">
              <div className="bg-[#0A2540] text-white px-3 py-2 font-extrabold text-sm flex items-center gap-1.5">
                <IndianRupee className="w-4 h-4" />
                <span>Application Fee</span>
              </div>
              <table className="fja-table">
                <tbody>
                  <tr>
                    <td className="font-bold text-slate-800 w-1/2">General / OBC / EWS</td>
                    <td>{job.applicationFee.generalObc}</td>
                  </tr>
                  <tr>
                    <td className="font-bold text-slate-800">SC / ST / PwD</td>
                    <td>{job.applicationFee.scStPwd}</td>
                  </tr>
                  <tr>
                    <td className="font-bold text-slate-800">Female Candidates</td>
                    <td>{job.applicationFee.female}</td>
                  </tr>
                  <tr>
                    <td className="font-bold text-slate-800">Payment Mode</td>
                    <td>{job.applicationFee.paymentMode}</td>
                  </tr>
                </tbody>
              </table>
            </section>
          </div>

          {/* Age Limit */}
          <section className="border border-slate-300 rounded-lg overflow-hidden">
            <div className="bg-[#0A2540] text-white px-3 py-2 font-extrabold text-sm flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>Age Limit (as on {job.ageLimit.ageAsOn})</span>
            </div>
            <div className="p-3 text-xs sm:text-[13px] grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white">
              <div>
                <span className="font-bold text-slate-600 block">Minimum Age:</span>
                <span className="font-extrabold text-[#0A2540]">{job.ageLimit.minAge}</span>
              </div>
              <div>
                <span className="font-bold text-slate-600 block">Maximum Age:</span>
                <span className="font-extrabold text-[#0A2540]">{job.ageLimit.maxAge}</span>
              </div>
              <div>
                <span className="font-bold text-slate-600 block">Age Relaxation:</span>
                <span>{job.ageLimit.relaxationNote}</span>
              </div>
            </div>
          </section>

          {/* Vacancy Details */}
          <section className="border border-slate-300 rounded-lg overflow-hidden">
            <div className="bg-[#0A2540] text-white px-3 py-2 font-extrabold text-sm">
              Vacancy Details &amp; Qualification
            </div>
            <div className="overflow-x-auto">
              <table className="fja-table">
                <thead>
                  <tr>
                    <th>Post Name</th>
                    <th>Total Posts</th>
                    <th>Pay Scale / Stipend</th>
                    <th>Eligibility / Qualification</th>
                  </tr>
                </thead>
                <tbody>
                  {job.vacancyDetails.map((row, index) => (
                    <tr key={`${row.postName}-${index}`}>
                      <td className="font-bold text-[#0A2540]">{row.postName}</td>
                      <td className="font-bold text-emerald-800 whitespace-nowrap">{row.totalPosts}</td>
                      <td>{row.payScale}</td>
                      <td>{row.eligibility}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Outstream / In-Article Video & Display Ad Slot (Cleanly Separated From Links) */}
          <AdSlot placement="video" />

          {/* Selection Process & How to Apply */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section className="border border-slate-300 rounded-lg overflow-hidden bg-white">
              <div className="bg-[#0A2540] text-white px-3 py-2 font-extrabold text-sm flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Selection Process</span>
              </div>
              <ul className="p-3.5 space-y-2 text-xs sm:text-[13px] text-slate-800 list-disc pl-6">
                {(job.selectionProcess && job.selectionProcess.length > 0
                  ? job.selectionProcess
                  : [
                      "Written Exam / Computer Based Test (CBT)",
                      "Skill Test / Physical Test / Interview (if applicable)",
                      "Document Verification & Medical Check"
                    ]
                ).map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ul>
            </section>

            <section className="border border-slate-300 rounded-lg overflow-hidden bg-white">
              <div className="bg-[#0A2540] text-white px-3 py-2 font-extrabold text-sm flex items-center gap-1.5">
                <ClipboardList className="w-4 h-4" />
                <span>How to Apply</span>
              </div>
              <ol className="p-3.5 space-y-2 text-xs sm:text-[13px] text-slate-800 list-decimal pl-6">
                {(job.howToApply && job.howToApply.length > 0
                  ? job.howToApply
                  : [
                      "Open the Official Notification PDF linked below and verify eligibility.",
                      "Click Apply Online / Official Website below.",
                      "Fill out the application form, upload documents, and pay the fee.",
                      "Submit before the Last Date and save a copy for reference."
                    ]
                ).map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </section>
          </div>

          {/* Direct Important Links Table */}
          <section className="border-2 border-[#0A2540] rounded-lg overflow-hidden">
            <div className="bg-fja-red text-white px-3 py-2.5 font-extrabold text-sm text-center uppercase tracking-wide">
              Important Links — {job.shortBoard}
            </div>
            <table className="fja-table">
              <tbody>
                <tr>
                  <td className="font-extrabold text-[#0A2540] w-1/2">Apply Online</td>
                  <td className="text-center">
                    <a
                      href={job.importantLinks.applyOnline}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-extrabold text-fja-link hover:text-fja-red underline"
                    >
                      <span>Click Here to Apply</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </td>
                </tr>
                <tr>
                  <td className="font-extrabold text-[#0A2540]">Official Notification PDF</td>
                  <td className="text-center">
                    <a
                      href={job.importantLinks.officialNotificationPdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-extrabold text-fja-red hover:underline"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Download Official Notification</span>
                    </a>
                  </td>
                </tr>
                {job.importantLinks.admitCardUrl && (
                  <tr>
                    <td className="font-extrabold text-[#0A2540]">Download Admit Card / Hall Ticket</td>
                    <td className="text-center">
                      <a
                        href={job.importantLinks.admitCardUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-extrabold text-fja-link hover:text-fja-red underline"
                      >
                        <span>Download Hall Ticket</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </td>
                  </tr>
                )}
                {job.importantLinks.resultUrl && (
                  <tr>
                    <td className="font-extrabold text-[#0A2540]">Check Result / Merit List</td>
                    <td className="text-center">
                      <a
                        href={job.importantLinks.resultUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-extrabold text-emerald-700 hover:underline"
                      >
                        <span>Check Result</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </td>
                  </tr>
                )}
                <tr>
                  <td className="font-extrabold text-[#0F2942]">Official Website</td>
                  <td className="text-center">
                    <a
                      href={job.importantLinks.officialWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-extrabold text-[#1D4ED8] hover:text-[#DC2626] underline"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Official Recruitment Portal</span>
                    </a>
                  </td>
                </tr>
                <DetailCommunityAlertRow />
              </tbody>
            </table>
          </section>

          {/* FAQs for SEO & Candidates */}
          <section className="border border-slate-300 rounded-lg overflow-hidden">
            <div className="bg-[#0A2540] text-white px-3 py-2 font-extrabold text-sm flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4" />
              <span>Frequently Asked Questions</span>
            </div>
            <div className="divide-y divide-slate-200 bg-white">
              {faqs.map((item, idx) => (
                <details key={idx} className="p-3 text-xs sm:text-[13px]" open={idx === 0}>
                  <summary className="font-bold text-[#0A2540] cursor-pointer">{item.question}</summary>
                  <p className="mt-1.5 text-slate-700 leading-relaxed">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>

          {/* DutyPe Cross-Link Banner */}
          <div className="bg-fja-yellow border border-fja-yellowBorder rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
            <div>
              <strong className="text-[#0A2540]">Want Daily Income While Preparing for Govt Exams?</strong>
              <p className="text-slate-800 mt-0.5">
                Find verified local part-time, warehouse, delivery &amp; skilled worker jobs near you on DutyPe.
              </p>
            </div>
            <a
              href="https://dutype.in"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#0A2540] hover:bg-fja-red text-white font-bold px-3.5 py-2 rounded-md inline-flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <span>Visit DutyPe.in</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Additional In-Feed ad unit after application details */}
          <AdSlot placement="infeed" />
        </div>
      </div>

      {/* Similar Active Jobs */}
      {relatedJobs.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="bg-[#0F2942] text-white px-4 py-2.5 font-extrabold text-sm">
            Similar Active Jobs in {job.state} &amp; {job.category}
          </div>
          <div className="overflow-x-auto">
            <table className="fja-table">
              <thead>
                <tr>
                  <th>Post Date</th>
                  <th>Organization &amp; State</th>
                  <th>Post Name &amp; Vacancies</th>
                  <th>Last Date</th>
                  <th className="text-center">Details</th>
                </tr>
              </thead>
              <tbody>
                {relatedJobs.map((rel) => (
                  <tr key={rel.id}>
                    <td className="whitespace-nowrap tabular-nums">{rel.postDate}</td>
                    <td>
                      <span className="font-bold text-[#0F2942] line-clamp-2">{rel.recruitmentBoard}</span>{" "}
                      <span className="text-[11px] text-slate-500">({rel.state})</span>
                    </td>
                    <td>
                      <Link href={`/jobs/${rel.slug}`} className="text-[#1D4ED8] font-bold hover:underline">
                        {rel.postName} ({rel.totalVacancies})
                      </Link>
                    </td>
                    <td className="font-bold text-[#DC2626] whitespace-nowrap tabular-nums">{rel.lastDate}</td>
                    <td className="text-center whitespace-nowrap">
                      <Link href={`/jobs/${rel.slug}`} className="inline-block bg-[#059669] hover:bg-emerald-700 text-white font-bold text-xs px-2.5 py-1 rounded-md">
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <AdSlot placement="multiplex" />
    </article>
  );
}
