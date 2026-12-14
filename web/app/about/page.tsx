import type { Metadata } from "next";
import Link from "next/link";

import { SiteShell } from "@/components/site-shell";
import { SITE_URL, SUPPORT_EMAIL } from "@/lib/public-site";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "About DutyPe | KGPV Innovation Solutions Private Limited",
  description:
    "Learn about DutyPe, operated by KGPV Innovation Solutions Private Limited. Our mission is to connect local workers across India directly with verified employers at zero commission.",
  alternates: { canonical: `${SITE_URL}/about` },
  robots: { index: true, follow: true },
  openGraph: {
    title: "About DutyPe | KGPV Innovation Solutions Private Limited",
    description:
      "Connecting local delivery riders, warehouse staff, drivers, helpers, security, and housekeeping workers directly with verified neighborhood employers across India.",
    url: `${SITE_URL}/about`,
    type: "website",
    siteName: "DutyPe",
  },
};

export default function AboutPage() {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "DutyPe",
    legalName: "KGPV Innovation Solutions Private Limited",
    url: SITE_URL,
    email: SUPPORT_EMAIL,
    areaServed: "IN",
    description:
      "Local work and neighborhood hiring platform operated by KGPV Innovation Solutions Private Limited, connecting blue-collar and grey-collar workers directly with verified employers across India.",
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "About Us", item: `${SITE_URL}/about` },
    ],
  };

  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/" className="hover:text-slate-900">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-slate-900">About Us</li>
          </ol>
        </nav>

        <header className="mb-10">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
            About DutyPe
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Connecting India&apos;s Local Workforce Directly With Verified Employers
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            DutyPe is a hyper-local hiring and daily-work discovery platform operated by{" "}
            <strong className="font-semibold text-slate-900">
              KGPV Innovation Solutions Private Limited
            </strong>
            . We exist to make finding honest neighborhood work—and hiring reliable local
            staff—fast, transparent, and completely free of middlemen or worker fees.
          </p>
        </header>

        <div className="space-y-8">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">Our Mission</h2>
            <p className="mt-3 leading-relaxed text-slate-700">
              Every day, millions of skilled and hardworking Indians—including delivery riders,
              warehouse pickers and packers, commercial drivers, helpers, security guards,
              housekeeping staff, cooks, and technicians—travel long distances or rely on
              informal agents who charge unfair commissions just to find a shift or monthly job.
            </p>
            <p className="mt-3 leading-relaxed text-slate-700">
              At the same time, local shops, warehouses, logistics hubs, clinics, restaurants,
              and households struggle to reach dependable workers within a few kilometers of
              their workplace. DutyPe bridges this gap directly by matching workers and employers
              by distance, skill, and shift availability—with{" "}
              <strong className="font-semibold text-slate-900">
                0% commission and zero registration fees for job seekers
              </strong>
              .
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">
              Verification &amp; Safety Standards
            </h2>
            <p className="mt-3 leading-relaxed text-slate-700">
              Trust is the foundation of neighborhood hiring. We maintain strict platform
              standards to protect both workers and local businesses:
            </p>
            <ul className="mt-4 space-y-3 text-slate-700">
              <li className="flex gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                <span>
                  <strong className="font-semibold text-slate-900">
                    Strict Zero-Fee Policy for Workers:
                  </strong>{" "}
                  Employers and recruiters on DutyPe are prohibited from charging workers any
                  registration, uniform deposit, training, or placement fee. Listings that
                  request upfront money are removed immediately.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                <span>
                  <strong className="font-semibold text-slate-900">
                    Verified Employer Accounts:
                  </strong>{" "}
                  Businesses and individual employers authenticate their mobile number and
                  business details before publishing shifts or contacting applicants.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                <span>
                  <strong className="font-semibold text-slate-900">
                    Clear Wage &amp; Shift Transparency:
                  </strong>{" "}
                  Job posts specify whether work is daily-shift or full-time monthly, along with
                  expected pay ranges, shift timings, and exact neighborhood location before a
                  worker applies.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                <span>
                  <strong className="font-semibold text-slate-900">
                    Rapid Moderation &amp; Reporting:
                  </strong>{" "}
                  Every job listing and user profile can be flagged directly inside the platform or
                  via{" "}
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="font-medium text-emerald-700 underline"
                  >
                    {SUPPORT_EMAIL}
                  </a>
                  , with active review by our moderation team.
                </span>
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">
              Operating Company &amp; Official Contact
            </h2>
            <div className="mt-4 grid gap-4 text-sm text-slate-700 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Registered Legal Entity
                </div>
                <div className="mt-1 text-base font-bold text-slate-900">
                  KGPV Innovation Solutions Private Limited
                </div>
                <p className="mt-1 text-slate-600">India (Registered Private Limited Company)</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Official Support &amp; Compliance
                </div>
                <div className="mt-1 text-base font-bold text-slate-900">
                  <a href={`mailto:${SUPPORT_EMAIL}`} className="text-emerald-700 hover:underline">
                    {SUPPORT_EMAIL}
                  </a>
                </div>
                <p className="mt-1 text-slate-600">
                  For worker safety reports, employer verification, or data requests.
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/guides"
                className="inline-flex items-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Read Worker &amp; Hiring Guides
              </Link>
              <Link
                href="/safety"
                className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
              >
                Review Safety Guidelines
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
              >
                Contact Support
              </Link>
            </div>
          </section>
        </div>
      </div>
    </SiteShell>
  );
}
