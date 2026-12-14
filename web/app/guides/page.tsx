import type { Metadata } from "next";
import Link from "next/link";

import { SiteShell } from "@/components/site-shell";
import { CAREER_GUIDES } from "@/lib/guides";
import { SITE_URL } from "@/lib/public-site";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Career & Worker Guides for Local Jobs in India | DutyPe",
  description:
    "Practical guides on daily wages, warehouse and delivery salaries, avoiding job scams, required factory documents, and hiring local staff across India.",
  alternates: { canonical: `${SITE_URL}/guides` },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Career & Worker Guides for Local Jobs in India | DutyPe",
    description:
      "Original, practical guides covering pay benchmarks, job-scam prevention, onboarding documents, and local hiring across India.",
    url: `${SITE_URL}/guides`,
    type: "website",
    siteName: "DutyPe",
  },
};

export default function GuidesIndexPage() {
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "DutyPe Career & Worker Guides",
    itemListElement: CAREER_GUIDES.map((guide, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${SITE_URL}/guides/${guide.slug}`,
      name: guide.title,
    })),
  };

  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/" className="hover:text-slate-900">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-slate-900">Career &amp; Worker Guides</li>
          </ol>
        </nav>

        <header className="mb-10 max-w-3xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
            DutyPe Editorial Resources
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Career &amp; Worker Guides for Local Work in India
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            Clear, actionable handbooks written for delivery riders, warehouse associates,
            drivers, factory workers, and small business owners across India. Learn realistic
            pay benchmarks, verify genuine employers, and prepare documents before your first
            shift.
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          {CAREER_GUIDES.map((guide) => (
            <article
              key={guide.slug}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2 text-xs font-semibold">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-800">
                    {guide.category}
                  </span>
                  <span className="text-slate-500">{guide.readTime}</span>
                </div>
                <h2 className="text-xl font-bold leading-snug text-slate-900">
                  <Link href={`/guides/${guide.slug}`} className="hover:text-emerald-700">
                    {guide.title}
                  </Link>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{guide.description}</p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
                <span className="text-xs text-slate-500">Updated {guide.updatedAt}</span>
                <Link
                  href={`/guides/${guide.slug}`}
                  className="font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  Read full guide &rarr;
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </SiteShell>
  );
}
