import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { INDIAN_STATES, getStateBySlug } from "@/lib/states";
import { buildItemListJsonLd, getAllJobs, getJobsByState, getStateCounts, SITE_URL } from "@/lib/jobs";
import { StateJobsClient } from "@/components/StateJobsClient";
import { AdSlot } from "@/components/AdSlot";

interface StatePageProps {
  params: { state: string };
}

export function generateStaticParams() {
  return INDIAN_STATES.map((s) => ({ state: s.slug }));
}

export function generateMetadata({ params }: StatePageProps): Metadata {
  const state = getStateBySlug(params.state);
  if (!state) return { title: "State Not Found" };

  const title = `${state.name} Govt Jobs 2026 – Latest State Sarkari Naukri, Dates & Apply Links`;
  const description = `Latest ${state.name} Government Jobs 2026. Check active notifications, vacancies, qualification, application fee, last dates, and official Apply Online links on DutyPe Job Alerts.`;

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}/states/${state.slug}`
    },
    openGraph: {
      type: "website",
      url: `${SITE_URL}/states/${state.slug}`,
      title,
      description
    }
  };
}

export default function StateJobsPage({ params }: StatePageProps) {
  const state = getStateBySlug(params.state);
  if (!state) notFound();

  const allJobs = getAllJobs();
  const stateJobs = getJobsByState(state.slug);
  const allIndiaJobs = state.slug === "all-india" ? [] : getJobsByState("all-india").slice(0, 12);
  const stateCounts = getStateCounts(allJobs);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `${state.name} Free Job Alert 2026`,
        url: `${SITE_URL}/states/${state.slug}`,
        description: `Active government and PSU recruitment alerts in ${state.name}.`
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "States", item: `${SITE_URL}/states` },
          { "@type": "ListItem", position: 3, name: state.name, item: `${SITE_URL}/states/${state.slug}` }
        ]
      },
      buildItemListJsonLd(`${state.name} Free Job Alert 2026`, `${SITE_URL}/states/${state.slug}`, stateJobs),
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: `How many active ${state.name} Free Job Alerts are available today?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `There are currently ${stateJobs.length} active ${state.name} Govt & Sarkari notifications listed with direct Apply Online and PDF links.`
            }
          }
        ]
      }
    ]
  };

  return (
    <div className="space-y-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav aria-label="Breadcrumb" className="text-xs text-slate-600 flex items-center gap-1.5 flex-wrap">
        <Link href="/" className="text-fja-link font-bold hover:underline inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Home
        </Link>
        <span>/</span>
        <Link href="/states" className="text-fja-link font-bold hover:underline">
          All States
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-800">{state.name}</span>
      </nav>

      <section className="bg-white border border-slate-300 rounded-lg overflow-hidden shadow-xs">
        <div className="bg-[#0A2540] text-white px-4 py-3 border-b-4 border-fja-red">
          <h1 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
            <MapPin className="w-5 h-5 text-amber-300" />
            <span>{state.name} Government Jobs 2026 ({stateJobs.length} Active Alerts)</span>
          </h1>
          <p className="text-xs text-blue-100 mt-1">
            Click any notification below for complete eligibility, fee breakdown, age limit, dates, and official Apply
            Online / PDF links.
          </p>
        </div>
        <div className="p-3">
          <StateJobsClient stateName={state.name} jobs={stateJobs} />
        </div>
      </section>

      <AdSlot placement="infeed" />

      {allIndiaJobs.length > 0 && (
        <section className="bg-white border border-slate-300 rounded-lg overflow-hidden shadow-xs">
          <div className="bg-[#0A2540] text-white px-3.5 py-2 font-extrabold text-sm border-b-2 border-fja-red">
            All India Central Govt, Bank &amp; Railway Openings Eligible in {state.name}
          </div>
          <div className="p-3">
            <StateJobsClient stateName="All India" jobs={allIndiaJobs} />
          </div>
        </section>
      )}

      {/* Quick Switch Other States */}
      <section className="bg-white border border-slate-300 rounded-lg p-3">
        <h2 className="text-xs font-extrabold uppercase tracking-wide text-[#0A2540] mb-2">
          Browse Other Indian States
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {INDIAN_STATES.filter((s) => (stateCounts[s.slug] || 0) > 0 && s.slug !== state.slug).map((s) => (
            <Link
              key={s.slug}
              href={`/states/${s.slug}`}
              className="text-xs font-bold px-2.5 py-1 rounded border border-slate-300 bg-slate-50 hover:bg-fja-yellow text-[#0A2540]"
            >
              {s.name} ({stateCounts[s.slug]})
            </Link>
          ))}
        </div>
      </section>

      <AdSlot placement="multiplex" />
    </div>
  );
}
