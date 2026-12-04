import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, GraduationCap, HelpCircle } from "lucide-react";
import {
  buildItemListJsonLd,
  CATEGORY_HUBS,
  getAllJobs,
  getQualificationHub,
  QUALIFICATION_HUBS,
  SITE_URL,
} from "@/lib/jobs";
import { StateJobsClient } from "@/components/StateJobsClient";
import { AdSlot } from "@/components/AdSlot";

interface QualificationPageProps {
  params: { qualification: string };
}

export function generateStaticParams() {
  return QUALIFICATION_HUBS.map((q) => ({ qualification: q.slug }));
}

export function generateMetadata({ params }: QualificationPageProps): Metadata {
  const hub = getQualificationHub(params.qualification);
  if (!hub) return { title: "Qualification Not Found" };

  return {
    title: hub.metaTitle,
    description: hub.metaDescription,
    keywords: hub.keywords,
    alternates: {
      canonical: `${SITE_URL}/qualification/${hub.slug}`,
    },
    openGraph: {
      type: "website",
      url: `${SITE_URL}/qualification/${hub.slug}`,
      title: hub.metaTitle,
      description: hub.metaDescription,
    },
  };
}

export default function QualificationHubPage({ params }: QualificationPageProps) {
  const hub = getQualificationHub(params.qualification);
  if (!hub) notFound();

  const allJobs = getAllJobs();
  const matchedJobs = allJobs.filter(hub.match);
  const displayJobs = matchedJobs.length > 0 ? matchedJobs : allJobs.slice(0, 20);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: hub.h1,
        url: `${SITE_URL}/qualification/${hub.slug}`,
        description: hub.metaDescription,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: hub.label, item: `${SITE_URL}/qualification/${hub.slug}` },
        ],
      },
      buildItemListJsonLd(hub.h1, `${SITE_URL}/qualification/${hub.slug}`, displayJobs),
      {
        "@type": "FAQPage",
        mainEntity: hub.faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
    ],
  };

  return (
    <div className="space-y-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav aria-label="Breadcrumb" className="text-xs text-slate-600 flex items-center gap-1.5 flex-wrap">
        <Link href="/" className="text-fja-link font-bold hover:underline inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Free Job Alert Home
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-800">{hub.label}</span>
      </nav>

      <section className="bg-white border border-slate-300 rounded-lg overflow-hidden shadow-xs">
        <div className="bg-[#0A2540] text-white px-4 py-3.5 border-b-4 border-fja-red">
          <h1 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-amber-300 shrink-0" />
            <span>{hub.h1}</span>
          </h1>
          <p className="text-xs text-blue-100 mt-1.5 leading-relaxed">{hub.intro}</p>
        </div>

        <div className="p-3">
          <StateJobsClient stateName={hub.label} jobs={displayJobs} />
        </div>
      </section>

      <AdSlot placement="infeed" />

      <section className="bg-white border border-slate-300 rounded-lg p-4 space-y-3">
        <h2 className="text-sm font-extrabold text-[#0F2942] flex items-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-[#1D4ED8]" />
          Frequently Asked Questions – {hub.label}
        </h2>
        <div className="space-y-2.5">
          {hub.faqs.map((faq) => (
            <div key={faq.question} className="border-b border-slate-100 pb-2 last:border-b-0 last:pb-0">
              <h3 className="text-xs font-bold text-slate-900">{faq.question}</h3>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white border border-slate-300 rounded-lg p-3.5">
        <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-600 mb-2">
          Browse By Qualification &amp; Exam Category
        </h2>
        <div className="flex flex-wrap gap-2 text-xs">
          {QUALIFICATION_HUBS.filter((q) => q.slug !== hub.slug).map((q) => (
            <Link
              key={q.slug}
              href={`/qualification/${q.slug}`}
              className="px-2.5 py-1 rounded bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold"
            >
              {q.label}
            </Link>
          ))}
          {CATEGORY_HUBS.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className="px-2.5 py-1 rounded bg-slate-100 hover:bg-blue-50 text-[#1D4ED8] font-bold"
            >
              {c.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
