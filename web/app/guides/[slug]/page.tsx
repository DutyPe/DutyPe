import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SiteShell } from "@/components/site-shell";
import { CAREER_GUIDES, getGuideBySlug } from "@/lib/guides";
import { SITE_URL } from "@/lib/public-site";

export const dynamic = "force-static";

export function generateStaticParams() {
  return CAREER_GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};

  const url = `${SITE_URL}/guides/${guide.slug}`;
  return {
    title: `${guide.title} | DutyPe Guides`,
    description: guide.description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      title: guide.title,
      description: guide.description,
      url,
      type: "article",
      publishedTime: guide.publishedAt,
      modifiedTime: guide.updatedAt,
      siteName: "DutyPe",
    },
    twitter: {
      card: "summary_large_image",
      title: guide.title,
      description: guide.description,
    },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const relatedGuides = CAREER_GUIDES.filter((item) => item.slug !== guide.slug).slice(0, 3);
  const url = `${SITE_URL}/guides/${guide.slug}`;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    datePublished: guide.publishedAt,
    dateModified: guide.updatedAt,
    mainEntityOfPage: url,
    author: {
      "@type": "Organization",
      name: "DutyPe Editorial Team (KGPV Innovation Solutions Private Limited)",
    },
    publisher: {
      "@type": "Organization",
      name: "DutyPe",
      url: SITE_URL,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides` },
      { "@type": "ListItem", position: 3, name: guide.shortTitle, item: url },
    ],
  };

  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-slate-900">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/guides" className="hover:text-slate-900">
                Guides
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-slate-900">{guide.shortTitle}</li>
          </ol>
        </nav>

        <header className="mb-8 border-b border-slate-200 pb-8">
          <div className="mb-3 flex flex-wrap items-center gap-3 text-xs font-semibold">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-800">
              {guide.category}
            </span>
            <span className="text-slate-500">{guide.readTime}</span>
            <span className="text-slate-400">&bull;</span>
            <span className="text-slate-500">Updated {guide.updatedAt}</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {guide.title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-700">{guide.intro}</p>
        </header>

        <div className="space-y-8">
          {guide.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {section.heading}
              </h2>
              {section.paragraphs.map((paragraph, index) => (
                <p key={index} className="text-base leading-relaxed text-slate-700">
                  {paragraph}
                </p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm leading-relaxed text-slate-700">
                  {section.bullets.map((bullet) => (
                    <li key={bullet} className="flex gap-3">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <aside className="mt-12 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Safety Reminder From DutyPe
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            Genuine employers on DutyPe never ask job seekers for registration charges,
            processing fees, or security deposits. Always verify the workplace address and
            report suspicious listings in the app or via{" "}
            <Link href="/safety" className="font-semibold text-emerald-800 underline">
              our Safety Guidelines
            </Link>
            .
          </p>
        </aside>

        <section className="mt-12 border-t border-slate-200 pt-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">More Worker &amp; Hiring Guides</h2>
            <Link href="/guides" className="text-sm font-semibold text-emerald-700 hover:underline">
              View all guides &rarr;
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {relatedGuides.map((item) => (
              <Link
                key={item.slug}
                href={`/guides/${item.slug}`}
                className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-300"
              >
                <div className="text-xs font-semibold text-emerald-700">{item.category}</div>
                <div className="mt-1.5 text-sm font-bold text-slate-900">{item.shortTitle}</div>
                <div className="mt-2 text-xs text-slate-500">{item.readTime}</div>
              </Link>
            ))}
          </div>
        </section>
      </article>
    </SiteShell>
  );
}
