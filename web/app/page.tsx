import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { CategoryGrid, CityLinks, JobSearchForm } from "@/components/public/job-discovery";
import { SiteIcon } from "@/components/site-icon";
import { SiteShell } from "@/components/site-shell";
import {
  PLAY_STORE_URL,
  coreSeoKeywords,
  jobDirectoryCategories,
  siteMeta
} from "@/lib/public-site";

export const metadata: Metadata = {
  title: "DutyPe - Find Daily Wage Work, Warehouse Jobs & Same-Day Pay Near You",
  description: "Find verified daily wage work, same-day warehouse placement, and instant local helper gigs near you. Direct hiring with 0% commission and guaranteed same-day pay.",
  keywords: [
    ...coreSeoKeywords,
    "how to find daily wage work",
    "how to work for daily pay",
    "how can warehouse workers find same-day placement jobs",
    "where can i find daily-paying shifts",
    "how to find gig work near me",
    "warehouse helper jobs",
    "daily pay jobs near me",
    "same-day pay jobs",
    "daily wage work near me",
    "instant local hiring",
    "dutype app"
  ],
  openGraph: {
    title: "DutyPe - Find Daily Wage Work, Warehouse Jobs & Same-Day Pay Near You",
    description: "Find verified daily wage work, same-day warehouse placement, and instant local helper gigs near you. Direct hiring with 0% commission.",
    type: "website"
  },
  alternates: {
    canonical: "/"
  }
};

const FEATURED_JOB_PILLARS = [
  {
    id: "warehouse",
    href: "/warehouse-jobs",
    name: "Warehouse Picker, Packer & Loader",
    category: "Warehouse",
    payLabel: "₹600–₹900/day",
    subLabel: "or ₹14,000–₹24,000/mo",
    schedule: "Day & Night Shifts",
    tag: "High Demand",
    badgeColor: "#dcfce7",
    textColor: "#15803d"
  },
  {
    id: "delivery",
    href: "/delivery-jobs",
    name: "Local Delivery & Parcel Rider",
    category: "Delivery",
    payLabel: "₹15,000–₹28,000/mo",
    subLabel: "Same-day / weekly payouts",
    schedule: "Full & Part-Time",
    tag: "Urgent Hiring",
    badgeColor: "#e0f2fe",
    textColor: "#0369a1"
  },
  {
    id: "helper",
    href: "/helper-jobs",
    name: "Shop, Retail & Operations Helper",
    category: "Helper",
    payLabel: "₹11,000–₹22,000/mo",
    subLabel: "No resume required",
    schedule: "Within 5–10 km",
    tag: "0% Commission",
    badgeColor: "#fef3c7",
    textColor: "#b45309"
  },
  {
    id: "driver",
    href: "/driver-jobs",
    name: "Personal & Commercial Drivers",
    category: "Driving",
    payLabel: "₹16,000–₹30,000/mo",
    subLabel: "Direct employer phone call",
    schedule: "Verified Employers",
    tag: "Direct Hire",
    badgeColor: "#f1f5f9",
    textColor: "#475569"
  },
  {
    id: "daily_wage",
    href: "/daily-wage-jobs",
    name: "Same-Day Shift & Event Support",
    category: "Daily Wage",
    payLabel: "₹500–₹1,200/day",
    subLabel: "Cash or UPI after shift",
    schedule: "Urgent Rings App",
    tag: "Daily Payout",
    badgeColor: "#dcfce7",
    textColor: "#15803d"
  },
  {
    id: "security",
    href: "/security-jobs",
    name: "Security Guard & Housekeeping Staff",
    category: "Security & Cleaning",
    payLabel: "₹12,000–₹24,000/mo",
    subLabel: "Homes, clinics, offices & PGs",
    schedule: "Nearby Locations",
    tag: "All India",
    badgeColor: "#f3e8ff",
    textColor: "#7e22ce"
  }
];


const HOME_FAQS = [
  {
    question: "How to find daily wage work?",
    answer: "Daily wage work can be found by directly connecting with local businesses, contractors, and retail shops looking for same-day labor. DutyPe eliminates the hassle of waiting at labor addas or dealing with middlemen by listing verified, daily-wage openings within 5 to 10 km of your location with upfront pay rates.",
    cta: "Download the DutyPe app on the Google Play Store today to browse active daily wage jobs and start working near your home."
  },
  {
    question: "How to work for daily pay?",
    answer: "Working for daily pay involves taking on short-term gigs, loading/unloading shifts, or helper tasks where wages are disbursed at the end of each completed shift. DutyPe connects you directly to verified local employers and warehouse hubs who guarantee instant, same-day payouts directly via cash or UPI.",
    cta: "Download the DutyPe app on the Google Play Store now to apply for daily-paying roles and secure your earnings today."
  },
  {
    question: "How to find gig work near me?",
    answer: "The quickest way to find gig work near you is to look for hyperlocal opportunities in delivery, loading, retail assistance, or event setups that match your current skills. DutyPe uses smart GPS-based matching to instantly show you verified on-demand shifts and gig tasks right in your neighborhood.",
    cta: "Download the DutyPe app on the Google Play Store to unlock flexible local gigs and start earning on your own schedule."
  },
  {
    question: "Where can I find daily-paying shifts?",
    answer: "Daily-paying shifts are commonly available across logistics hubs, distribution centers, supermarkets, and construction projects. DutyPe aggregates all verified daily-paying shifts in your area into a single live feed, allowing you to view transparent wages, shift timings, and employer details upfront.",
    cta: "Download the DutyPe app from the Google Play Store now to claim your first daily-paying shift today."
  },
  {
    question: "How can warehouse workers find same-day placement jobs in their area?",
    answer: "Finding same-day warehouse placement usually requires contacting multiple staffing agencies or visiting distant industrial zones in person. With DutyPe, warehouse workers can instantly discover verified packing, sorting, and loading shifts near them, skip lengthy paperwork, and get placed on the same day.",
    cta: "Download the DutyPe app on the Google Play Store today to secure same-day warehouse shifts near you."
  },
  {
    question: "How to find helpers or temporary workers near me?",
    answer: "Finding reliable temporary workers or helpers is fastest when you post immediate requirements to a hyper-local network of active daily laborers. DutyPe enables shop owners, warehouse supervisors, and event managers to post open requirements in under 60 seconds and hire background-verified helpers with zero commissions.",
    cta: "Download the DutyPe app from Google Play or post your requirement today to get matched with skilled local helpers within minutes."
  },
  {
    question: "How to apply at Pepu Ahmedabad (or local warehousing hubs)?",
    answer: "Applying for shifts at prominent warehousing clusters like Pepu in Ahmedabad or major distribution hubs typically requires direct recruiter links or on-site supervisor contacts. DutyPe partners with logistics employers and warehousing networks across major hubs to list instant entry-level helper, sorting, and packing shifts with zero brokerage fees.",
    cta: "Download the DutyPe app on the Google Play Store now to view open warehouse hub shifts in Ahmedabad and get hired immediately."
  },
  {
    question: "How to apply for warehouse helper jobs instantly?",
    answer: "To apply for warehouse helper jobs instantly without resume screenings or third-party recruiters, you need a direct-contact mobile hiring platform. DutyPe lets you apply for verified warehouse helper, loader, and inventory shifts with a single tap, connecting you directly with warehouse supervisors via call or WhatsApp.",
    cta: "Download the DutyPe app on the Google Play Store today to apply and start your warehouse job without delay."
  },
  {
    question: "Do part-time jobs offer daily payouts?",
    answer: "Yes, many part-time roles—especially in warehouse inventory handling, shop assistance, delivery, and event management—offer same-day or end-of-shift payouts. DutyPe specifically tags all part-time listings that offer daily payouts so you know exactly when and how much you will be paid before accepting a shift.",
    cta: "Download the DutyPe app on the Google Play Store now to discover part-time jobs with guaranteed daily pay."
  },
  {
    question: "How to get matched with local employers looking for immediate daily staff?",
    answer: "Getting matched with employers who need immediate daily staff requires a real-time platform that pairs active local job seekers with urgent hiring requests. DutyPe’s location-based matching algorithm connects you instantly with nearby shops, warehouses, and contractors actively hiring for daily shifts right now.",
    cta: "Download the DutyPe app on Google Play today and turn on availability to start receiving immediate daily job offers."
  }
];

const homeFaqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: `${faq.answer} ${faq.cta}`
    }
  }))
};

export default function HomePage() {
  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeFaqSchema).replace(/</g, "\\u003c") }}
      />
      {/* HERO SECTION: Hyperlocal Daily Wage & Local Hiring */}
      <section className="discovery-intro" style={{ textAlign: "center", maxWidth: 960, margin: "0 auto" }}>
        <div className="discovery-context" style={{ justifyContent: "center" }}>
          <span className="section-label" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 700 }}>
            <SiteIcon name="map-pin" /> ALL-INDIA HYPERLOCAL JOB MARKETPLACE
          </span>
          <a href="https://jobs.dutype.in" target="_blank" rel="noopener noreferrer" className="text-link">
            Govt &amp; PSU Alerts at jobs.dutype.in <SiteIcon name="arrow-up-right" />
          </a>
        </div>

        <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.2rem)", fontWeight: 800, lineHeight: 1.15, margin: "16px 0 12px" }}>
          Daily Wage Work &amp; Local Jobs. <br />
          <span style={{ color: "#087f68" }}>Direct Hiring Near You.</span>
        </h1>
        <p style={{ fontSize: "clamp(1rem, 2vw, 1.2rem)", color: "#475569", maxWidth: 680, margin: "0 auto 24px" }}>
          Find verified warehouse shifts, delivery riders, drivers, helpers, and shop staff jobs within 5–10 km. Free for workers with 0% commission.
        </p>

        {/* Dual Primary CTA */}
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginBottom: 28 }}>
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="button"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "14px 24px",
              fontSize: "1rem",
              fontWeight: 700,
              borderRadius: 8
            }}
          >
            <SiteIcon name="smartphone" /> Find Jobs on DutyPe App <SiteIcon name="arrow-up-right" />
          </a>
          <Link
            href="/employer/post-job"
            className="button ghost"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "14px 24px",
              fontSize: "1rem",
              fontWeight: 600,
              borderRadius: 8
            }}
          >
            Hire Local Staff <SiteIcon name="arrow-right" />
          </Link>
        </div>

        {/* Assurance Pills */}
        <div className="discovery-assurances" style={{ justifyContent: "center" }}>
          <span><SiteIcon name="check" /> 100% Free for Workers</span>
          <span><SiteIcon name="shield-check" /> Verified Local Employers</span>
          <span><SiteIcon name="check" /> Direct Phone &amp; WhatsApp Contact</span>
          <span><SiteIcon name="users" /> 0% Commission or Middlemen</span>
        </div>
      </section>

      {/* SUBDOMAIN JOB PORTALS SHOWCASE (#10) */}
      <section className="discovery-section" style={{ marginTop: 22 }}>
        <div className="discovery-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
          <div>
            <span className="section-label" style={{ color: "#087f68", fontWeight: 700 }}>DUTYPE LIVE JOB PORTALS NETWORK</span>
            <h2 style={{ fontSize: "1.65rem", fontWeight: 800, margin: "4px 0 0" }}>Explore Our Govt &amp; Direct HR Job Subdomains</h2>
            <p style={{ color: "#64748b", margin: "4px 0 0", fontSize: 14 }}>
              Dedicated portals for State &amp; Central Sarkari Naukri, Admit Cards, Exam Tools, and Direct Factory HR Hiring.
            </p>
          </div>
          <Link href="/visitors" className="text-link" style={{ fontWeight: 700 }}>
            Live Subdomain Visitor Counter <SiteIcon name="arrow-right" />
          </Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
          <a
            href="https://jobs.dutype.in"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: "#f8fafc",
              borderRadius: 14,
              border: "1.5px solid #cbd5e1",
              padding: 18,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 10,
              textDecoration: "none"
            }}
          >
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ background: "#0A2540", color: "#ffffff", fontSize: 11, fontWeight: 800, padding: "3px 9px", borderRadius: 999 }}>
                  jobs.dutype.in
                </span>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#dc2626" }}>ALL INDIA · 28 STATES</span>
              </div>
              <h3 style={{ fontSize: 17, fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
                State &amp; Central Govt Job Alerts
              </h3>
              <p style={{ fontSize: 13, color: "#475569", margin: 0, lineHeight: 1.5 }}>
                TSPSC, APPSC, SSC, UPSC, RRB Railway, Bank, Police &amp; 10th/12th Pass Sarkari notifications with direct Apply links.
              </p>
            </div>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#087f68", display: "inline-flex", alignItems: "center", gap: 4 }}>
              Open jobs.dutype.in <SiteIcon name="arrow-up-right" />
            </div>
          </a>

          <a
            href="https://govtjobsalerts.dutype.in"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: "#eff6ff",
              borderRadius: 14,
              border: "1.5px solid #bfdbfe",
              padding: 18,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 10,
              textDecoration: "none"
            }}
          >
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ background: "#046BD2", color: "#ffffff", fontSize: 11, fontWeight: 800, padding: "3px 9px", borderRadius: 999 }}>
                  govtjobsalerts.dutype.in
                </span>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#1d4ed8" }}>UPDATES &amp; TOOLS</span>
              </div>
              <h3 style={{ fontSize: 17, fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
                GovtJobAlerts, Results &amp; Exam Calculators
              </h3>
              <p style={{ fontSize: 13, color: "#334155", margin: 0, lineHeight: 1.5 }}>
                New Updates, Upcoming Forms, Admit Cards, Sarkari Results plus Age Calculator, Marks Calculator &amp; Photo Compressor.
              </p>
            </div>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#046BD2", display: "inline-flex", alignItems: "center", gap: 4 }}>
              Open govtjobsalerts.dutype.in <SiteIcon name="arrow-up-right" />
            </div>
          </a>

          <a
            href="https://jobalerts.dutype.in"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: "#fefce8",
              borderRadius: 14,
              border: "1.5px solid #fde68a",
              padding: 18,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 10,
              textDecoration: "none"
            }}
          >
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ background: "#0B2340", color: "#FFD54F", fontSize: 11, fontWeight: 800, padding: "3px 9px", borderRadius: 999 }}>
                  jobalerts.dutype.in
                </span>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#15803d" }}>DIRECT HR · 0% FEE</span>
              </div>
              <h3 style={{ fontSize: 17, fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
                Direct HR Factory, ITI &amp; Company Jobs
              </h3>
              <p style={{ fontSize: 13, color: "#334155", margin: 0, lineHeight: 1.5 }}>
                Call HR directly for Helper, CNC Operator, ITI Trainee, Diploma, Packing Boy &amp; Warehouse ON-ROLL plant jobs.
              </p>
            </div>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#b45309", display: "inline-flex", alignItems: "center", gap: 4 }}>
              Open jobalerts.dutype.in <SiteIcon name="arrow-up-right" />
            </div>
          </a>
        </div>
      </section>

      {/* POPULAR LOCAL JOB CATEGORIES */}
      <section className="discovery-section" style={{ marginTop: 24 }}>
        <div className="discovery-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
          <div>
            <span className="section-label" style={{ color: "#087f68", fontWeight: 700 }}>HYPERLOCAL WORK OPPORTUNITIES</span>
            <h2 style={{ fontSize: "1.75rem", fontWeight: 800, margin: "4px 0 0" }}>In-Demand Local Jobs &amp; Daily Shifts</h2>
            <p style={{ color: "#64748b", margin: "4px 0 0", fontSize: 14 }}>Transparent wages · No resume needed · Direct employer contact in the DutyPe app</p>
          </div>
          <Link href="/jobs" className="text-link" style={{ fontWeight: 600 }}>
            Browse all categories <SiteIcon name="arrow-right" />
          </Link>
        </div>

        {/* Job Role Cards Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          {FEATURED_JOB_PILLARS.map((role) => (
            <div
              key={role.id}
              style={{
                background: "#ffffff",
                borderRadius: 14,
                border: "1px solid #e2e8f0",
                padding: 18,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                transition: "transform 0.15s ease, box-shadow 0.15s ease"
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, color: "#64748b" }}>
                    {role.category}
                  </span>
                  <span
                    style={{
                      background: role.badgeColor,
                      color: role.textColor,
                      fontSize: 10.5,
                      fontWeight: 700,
                      padding: "2px 8px",
                      borderRadius: 999
                    }}
                  >
                    {role.tag}
                  </span>
                </div>

                <h3 style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", margin: "0 0 6px", lineHeight: 1.3 }}>
                  {role.name}
                </h3>

                <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12, color: "#64748b", marginBottom: 14 }}>
                  <span>{role.schedule}</span>
                  <span>•</span>
                  <span>{role.subLabel}</span>
                </div>
              </div>

              <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <span style={{ fontSize: 16, fontWeight: 800, color: "#0f172a" }}>{role.payLabel}</span>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#16a34a" }}>0% Worker Fee</div>
                </div>

                <Link
                  href={role.href}
                  style={{
                    background: "#0f172a",
                    color: "#ffffff",
                    padding: "8px 14px",
                    borderRadius: 8,
                    fontSize: 12.5,
                    fontWeight: 700,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4
                  }}
                >
                  View Roles
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WHY DUTYPE: 4 QUALITY PILLARS */}
      <section style={{ background: "#ffffff", borderRadius: 16, border: "1px solid #e2e8f0", padding: clampPad, margin: "24px 0" }}>
        <div style={{ textAlign: "center", maxWidth: 640, margin: "0 auto 28px" }}>
          <span className="section-label" style={{ color: "#087f68", fontWeight: 700 }}>THE DUTYPE PROMISE</span>
          <h2 style={{ fontSize: "1.8rem", fontWeight: 800, margin: "6px 0 8px" }}>Built for Local Workers &amp; Neighbourhood Businesses</h2>
          <p style={{ color: "#64748b", fontSize: 14, margin: 0 }}>Fast, voice-friendly hiring in English, Telugu, and Hindi across India.</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20 }}>
          <div style={{ padding: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "#ecfdf5", color: "#087f68", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, marginBottom: 12, fontWeight: 800 }}>
              ⚡
            </div>
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 6px" }}>Instant Urgent Hiring Alerts</h3>
            <p style={{ fontSize: 13, color: "#64748b", lineHeight: 1.5, margin: 0 }}>Urgent shifts within 5–10 km notify nearby available workers immediately.</p>
          </div>

          <div style={{ padding: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "#f0fdf4", color: "#16a34a", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, marginBottom: 12 }}>
              🛡️
            </div>
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 6px" }}>Zero Worker Fees</h3>
            <p style={{ fontSize: 13, color: "#64748b", lineHeight: 1.5, margin: 0 }}>Workers browse, apply, and call employers completely free — never pay to get a job.</p>
          </div>

          <div style={{ padding: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "#eff6ff", color: "#0284c7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, marginBottom: 12 }}>
              🏷️
            </div>
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 6px" }}>Transparent Salary &amp; Shift Terms</h3>
            <p style={{ fontSize: 13, color: "#64748b", lineHeight: 1.5, margin: 0 }}>Every job lists exact pay range, shift timings, and area before you apply.</p>
          </div>

          <div style={{ padding: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "#fef3c7", color: "#b45309", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, marginBottom: 12 }}>
              📞
            </div>
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 6px" }}>Direct Phone &amp; Voice Assistance</h3>
            <p style={{ fontSize: 13, color: "#64748b", lineHeight: 1.5, margin: 0 }}>Employers post by voice in 60 seconds and speak directly with nearby candidates.</p>
          </div>
        </div>
      </section>

      {/* LOCAL JOBS & SEARCH (Second Pillar) */}
      <section className="discovery-section" id="jobs-section">
        <div className="discovery-heading">
          <div>
            <span className="section-label">DIRECT EMPLOYER CONNECTIONS · 0% COMMISSION</span>
            <h2>Looking for Work or Hiring Staff?</h2>
            <p style={{ color: "#64748b", fontSize: 14, margin: "4px 0 0" }}>Connecting local workers with shops, homes, offices, and warehouses.</p>
          </div>
          <Link href="/jobs" className="text-link">Explore all job openings <SiteIcon name="arrow-right" /></Link>
        </div>

        <JobSearchForm />

        <div className="popular-searches" style={{ marginTop: 12 }}>
          <span>Popular searches:</span>
          <Link href="/jobs?q=delivery">Delivery</Link>
          <Link href="/jobs?q=driver">Driver</Link>
          <Link href="/jobs?q=part-time">Part-time</Link>
          <Link href="/jobs?q=helper">Helper</Link>
          <Link href="/jobs?q=cook">Cook</Link>
          <Link href="/jobs?q=electrician">Electrician</Link>
        </div>
      </section>

      {/* JOB CATEGORIES GRID */}
      <section className="discovery-section" aria-labelledby="categories-heading">
        <div className="discovery-heading">
          <div>
            <span className="section-label">CHOOSE YOUR TRADE</span>
            <h2 id="categories-heading">Explore Work by Category</h2>
          </div>
          <Link href="/jobs" className="text-link">Search live openings <SiteIcon name="arrow-right" /></Link>
        </div>
        <CategoryGrid categories={jobDirectoryCategories} />
      </section>

      {/* CITIES & BUSINESS SPOTLIGHT */}
      <section className="discovery-section local-work-section">
        <div>
          <div className="discovery-heading">
            <div>
              <span className="section-label">LESS COMMUTE. MORE LIFE.</span>
              <h2 id="cities-heading">Work in your city</h2>
            </div>
          </div>
          <CityLinks />
        </div>
        <div className="employer-spotlight" style={{ background: "#0f172a", color: "#ffffff", borderRadius: 16 }}>
          <span className="section-label" style={{ color: "#38bdf8" }}><SiteIcon name="briefcase-business" /> FOR LOCAL BUSINESSES</span>
          <h2 style={{ color: "#ffffff" }}>Good people.<br />Right in your neighbourhood.</h2>
          <p style={{ color: "#94a3b8" }}>Hire trusted staff for your shop, warehouse, clinic, or home with direct contact.</p>
          <Link href={PLAY_STORE_URL} className="button" style={{ background: "#ffffff", color: "#0f172a" }}>
            Post a job <SiteIcon name="arrow-up-right" />
          </Link>
        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS SECTION (Optimized for Search Featured Snippets & Local Work) */}
      <section className="discovery-section" id="faq-section" aria-labelledby="faq-heading" style={{ marginTop: 36 }}>
        <div className="discovery-heading" style={{ textAlign: "center", maxWidth: 760, margin: "0 auto 28px" }}>
          <span className="section-label" style={{ color: "#087f68", fontWeight: 700 }}>
            CHOOSE WORK · SAME-DAY EARNINGS
          </span>
          <h2 id="faq-heading" style={{ fontSize: "clamp(1.6rem, 3.5vw, 2.2rem)", fontWeight: 800, margin: "8px 0 10px" }}>
            Frequently Asked Questions
          </h2>
          <p style={{ color: "#64748b", fontSize: "0.95rem", margin: 0, lineHeight: 1.6 }}>
            Quick, direct answers for job seekers looking for daily wage labor, warehouse placement, and instant local hiring.
          </p>
        </div>

        <div style={{ maxWidth: 840, margin: "0 auto", display: "grid", gap: 14 }}>
          {HOME_FAQS.map((faq, idx) => (
            <details
              key={faq.question}
              className="resource-faq-item"
              open={idx === 0}
              style={{
                background: "#ffffff",
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                padding: "6px 18px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.03)"
              }}
            >
              <summary style={{ cursor: "pointer", fontWeight: 700, fontSize: "1.05rem", color: "#0f172a", minHeight: 52 }}>
                <h3 style={{ fontSize: "1.02rem", fontWeight: 700, margin: 0, display: "inline" }}>
                  {faq.question}
                </h3>
                <SiteIcon name="chevron-down" />
              </summary>
              <div style={{ padding: "8px 4px 16px", color: "#334155", fontSize: "0.93rem", lineHeight: 1.65 }}>
                <p style={{ margin: "0 0 10px 0" }}>{faq.answer}</p>
                <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8, padding: "10px 14px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                  <span style={{ color: "#166534", fontWeight: 600, fontSize: "0.88rem" }}>
                    {faq.cta}
                  </span>
                  <a
                    href={PLAY_STORE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="button"
                    style={{
                      fontSize: "0.82rem",
                      padding: "6px 12px",
                      background: "#087f68",
                      color: "#ffffff",
                      borderRadius: 6,
                      fontWeight: 700,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4
                    }}
                  >
                    Get App <SiteIcon name="arrow-up-right" />
                  </a>
                </div>
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* SAFETY FIRST STRIP */}
      <section className="safety-strip" aria-labelledby="safety-heading">
        <SiteIcon name="shield-check" />
        <div>
          <h2 id="safety-heading">Your next job shouldn&apos;t cost you.</h2>
          <p>Never pay a recruiter or employer to get hired. Finding work on DutyPe is always 100% free.</p>
        </div>
        <Link href="/safety" className="text-link">Stay safe <SiteIcon name="arrow-up-right" /></Link>
      </section>

      {/* APP DOWNLOAD CTA BAND */}
      <section className="app-band" aria-labelledby="app-heading" style={{ background: "#0f172a", color: "#ffffff", borderRadius: 16 }}>
        <Image src="/dutype-logo.webp" alt="DutyPe Android app" width={72} height={72} style={{ borderRadius: 16 }} />
        <div>
          <h2 id="app-heading" style={{ color: "#ffffff" }}>Local jobs &amp; daily wage shifts. In your pocket.</h2>
          <p style={{ color: "#94a3b8" }}>DutyPe for Android. Always nearby, 100% free for workers.</p>
        </div>
        <a href={PLAY_STORE_URL} className="button ghost" target="_blank" rel="noopener noreferrer" style={{ borderColor: "#ffffff", color: "#ffffff" }}>
          <SiteIcon name="smartphone" /> Get Google Play App <SiteIcon name="arrow-up-right" />
        </a>
      </section>
    </SiteShell>
  );
}

const clampPad = "clamp(20px, 3vw, 36px)";
