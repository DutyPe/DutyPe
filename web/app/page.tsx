import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { CategoryGrid, CityLinks, JobSearchForm } from "@/components/public/job-discovery";
import { SiteIcon } from "@/components/site-icon";
import { SiteShell } from "@/components/site-shell";
import { CAREER_GUIDES } from "@/lib/guides";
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
    question: "What are the typical daily and monthly pay ranges for warehouse, delivery, helper, and driver roles in India?",
    answer:
      "In metro hubs such as Bengaluru, Hyderabad, Delhi NCR, Mumbai, Pune, and Chennai, daily-shift warehouse pickers, packers, and helpers typically earn ₹550 to ₹850 per 8-to-9 hour shift, while Tier-2 cities usually pay ₹450 to ₹650 per shift. Full-time on-roll warehouse associates earn ₹14,000 to ₹22,000 per month plus overtime. Delivery riders generally earn ₹18,000 to ₹32,000 per month depending on city demand and order volume, and commercial LMV/van drivers earn ₹18,000 to ₹28,000 per month."
  },
  {
    question: "How does DutyPe verify employers and keep hiring 0% commission for workers?",
    answer:
      "Every employer registers with verified mobile and business details before posting local shifts or monthly openings. DutyPe charges zero brokerage, registration, or commission fees to workers—job seekers connect directly with verified neighborhood employers and HR contacts."
  },
  {
    question: "What documents should workers carry for same-day shifts or direct HR factory roles?",
    answer:
      "Carry your original Aadhaar card and PAN card for identity and KYC verification, an active bank account passbook or UPI ID in your own name for wage transfers, and 2 passport-size photographs. For technical, ITI, or driving jobs, also carry your trade certificate or valid commercial driving licence."
  },
  {
    question: "How do same-day cash or UPI shift payouts work?",
    answer:
      "For daily-wage and short-term shifts, the employer states the payout mode—direct cash or instant UPI transfer—and the exact shift rate upfront in the job post. Once your shift is completed and attendance is confirmed by the site supervisor or shop owner, wages are settled directly without middleman deductions."
  },
  {
    question: "How can I spot and avoid fake job agents or upfront-fee scams?",
    answer:
      "Genuine employers on DutyPe never ask for registration fees, uniform charges, training deposits, or document-processing money before hiring. Avoid anyone asking you to transfer money via UPI or QR code to confirm an interview, and never share bank OTPs or hand over original identity documents."
  },
  {
    question: "Do full-time warehouse and factory jobs include overtime or PF/ESIC benefits?",
    answer:
      "Many on-roll warehouse, logistics, and manufacturing roles offer statutory PF (Provident Fund) and ESIC medical coverage along with overtime pay (often 1.5x to 2x the hourly base rate) and night-shift allowances of ₹100 to ₹150 per shift. Always confirm whether the quoted pay is gross CTC or monthly in-hand take-home."
  },
  {
    question: "How fast can small shops, clinics, and warehouses hire local staff on DutyPe?",
    answer:
      "Local businesses can post a shift or monthly opening in under a minute with exact work location, shift timings, and pay range. Because DutyPe matches candidates within a 5 to 10 km radius, nearby workers can respond and call or message directly on the same day."
  },
  {
    question: "What should I do if a job listing asks for money or misrepresents wages?",
    answer:
      "Do not pay any fee or proceed with the interview. Flag the listing immediately inside the DutyPe app or email support@dutype.in with the job title and phone number so our moderation team can investigate and suspend offending accounts."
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
      text: faq.answer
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

      {/* EDITORIAL CAREER & WORKER GUIDES */}
      <section className="discovery-section" style={{ marginTop: 22 }} aria-labelledby="home-guides-heading">
        <div className="discovery-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
          <div>
            <span className="section-label" style={{ color: "#087f68", fontWeight: 700 }}>CAREER &amp; WORKER GUIDES</span>
            <h2 id="home-guides-heading" style={{ fontSize: "1.65rem", fontWeight: 800, margin: "4px 0 0" }}>
              Practical Handbooks for Local Workers &amp; Employers
            </h2>
            <p style={{ color: "#64748b", margin: "4px 0 0", fontSize: 14 }}>
              Wage benchmarks across Indian cities, scam-prevention checklists, and onboarding document guides.
            </p>
          </div>
          <Link href="/guides" className="text-link" style={{ fontWeight: 700 }}>
            All 6 worker guides <SiteIcon name="arrow-right" />
          </Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
          {CAREER_GUIDES.slice(0, 4).map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              style={{
                background: "#ffffff",
                borderRadius: 14,
                border: "1px solid #e2e8f0",
                padding: 18,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 10,
                textDecoration: "none",
                boxShadow: "0 1px 3px rgba(0,0,0,0.03)"
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ background: "#ecfdf5", color: "#065f46", fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 999 }}>
                    {guide.category}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 600, color: "#64748b" }}>{guide.readTime}</span>
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", margin: "0 0 6px", lineHeight: 1.35 }}>
                  {guide.shortTitle}
                </h3>
                <p style={{ fontSize: 13, color: "#475569", margin: 0, lineHeight: 1.55 }}>
                  {guide.description}
                </p>
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#087f68", display: "inline-flex", alignItems: "center", gap: 4 }}>
                Read guide <SiteIcon name="arrow-right" />
              </div>
            </Link>
          ))}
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
                <p style={{ margin: 0 }}>{faq.answer}</p>
              </div>
            </details>
          ))}
        </div>

        <div style={{ maxWidth: 840, margin: "22px auto 0", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 14, padding: "18px 22px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <strong style={{ color: "#14532d", fontSize: "1rem", display: "block" }}>
              Ready to browse verified local shifts or post a requirement?
            </strong>
            <span style={{ color: "#166534", fontSize: "0.88rem" }}>
              Connect directly with nearby employers or read our worker guides before your first shift.
            </span>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href="/guides" className="button ghost" style={{ fontSize: "0.86rem" }}>
              Read Worker Guides
            </Link>
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="button"
              style={{
                fontSize: "0.86rem",
                background: "#087f68",
                color: "#ffffff",
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: 4
              }}
            >
              Get DutyPe App <SiteIcon name="arrow-up-right" />
            </a>
          </div>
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
