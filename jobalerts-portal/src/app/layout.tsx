import type { Metadata } from "next";
import Script from "next/script";
import Link from "next/link";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Download, ExternalLink, PhoneCall, ShieldCheck, Zap } from "lucide-react";
import "./globals.css";
import { AdSlot } from "@/components/AdSlot";
import { PortalTopStrip } from "@/components/PortalTopStrip";
import { SmartAppBanner } from "@/components/SmartAppBanner";
import { VisitTracker } from "@/components/VisitTracker";
import { SITE_URL } from "@/lib/alert-jobs";
import { PLAY_STORE_URL } from "@/lib/lifecycle";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "DutyPe Direct JobAlerts 2026 | Verified Direct HR Factory, ITI, Helper & Company Jobs",
    template: "%s | DutyPe Direct JobAlerts",
  },
  description:
    "100% Free Direct HR Recruitment Jobs across India: Helper, Machine Operator, CNC, Packing Boy, Quality Inspector, ITI, Diploma, 10th/12th Pass & On-Roll Company Jobs with direct HR call numbers.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "192x192" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png",
  },
  alternates: { canonical: SITE_URL },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-5503082977524600";
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <head>
        <meta httpEquiv="Content-Security-Policy" content="upgrade-insecure-requests" />
        <meta name="monetag" content="b1dd0fd430ee5497919b7dcc861f5a27" />
      </head>
      <body className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F2942] antialiased">
        <VisitTracker siteKey="jobalerts.dutype.in" />
        <Script
          id="adsense-loader"
          async
          strategy="afterInteractive"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
          crossOrigin="anonymous"
        />
        {gaId && (
          <>
            <Script id="ga4-loader" async strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        )}

        <SmartAppBanner />

        <header className="sticky top-0 z-30 bg-[#0F2942] text-white border-b border-slate-800 shadow-sm">
          <div className="max-w-[1260px] mx-auto px-3 py-2.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
            <Link href="/" className="flex items-center gap-2.5 group">
              <img
                src="/dutype-logo.webp"
                alt="DutyPe"
                width={38}
                height={38}
                style={{
                  background: "transparent",
                  border: "none",
                  borderRadius: 0,
                  boxShadow: "none",
                  objectFit: "contain",
                }}
                className="w-9 h-9 shrink-0"
              />
              <div>
                <div className="font-extrabold text-lg leading-tight tracking-tight flex items-center gap-2">
                  <span className="group-hover:text-amber-300 transition-colors">DutyPe JobAlerts</span>
                  <span className="text-[10.5px] bg-[#059669] text-white px-2 py-0.5 rounded-full font-bold">
                    DIRECT HR
                  </span>
                </div>
                <div className="text-[11px] text-amber-300 font-semibold">
                  jobalerts.dutype.in · Verified Plant, ITI &amp; On-Roll Openings · Zero Fees
                </div>
              </div>
            </Link>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs font-bold">
              <a href="https://govtjobsalerts.dutype.in" className="bg-white/10 hover:bg-white/20 px-2.5 py-1.5 rounded-lg transition-colors">
                Govt Job Alerts
              </a>
              <a href="https://jobs.dutype.in" className="bg-white/10 hover:bg-white/20 px-2.5 py-1.5 rounded-lg transition-colors">
                State Govt Portal
              </a>
              <a
                href="https://dutype.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-[#0F2942] font-extrabold px-3 py-1.5 rounded-lg transition-colors"
              >
                <Zap className="w-3.5 h-3.5 text-[#DC2626]" />
                <span className="hidden sm:inline">Need Instant Daily Work or Staff? Visit DutyPe.in</span>
                <span className="sm:hidden">Local Daily Jobs · DutyPe.in</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#059669] hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download App</span>
              </a>
            </div>
          </div>
        </header>

        <div className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-4 py-4 flex justify-center gap-6">
          <main className="flex-1 min-w-0 max-w-[1060px] space-y-4">
            <PortalTopStrip siteKey="jobalerts.dutype.in" portalLabel="jobalerts.dutype.in" />
            <AdSlot placement="leaderboard" />
            {children}
          </main>
          <AdSlot placement="sidebar" />
        </div>

        <AdSlot placement="anchor" aboveStickyBar />

        <footer className="bg-[#0F2942] text-slate-300 text-xs mt-10 border-t-4 border-[#059669] pb-24 md:pb-4">
          <div className="max-w-[1260px] mx-auto px-4 py-7 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <img
                  src="/dutype-logo.webp"
                  alt="DutyPe"
                  width={32}
                  height={32}
                  style={{ background: "transparent", border: "none", borderRadius: 0, boxShadow: "none", objectFit: "contain" }}
                  className="w-8 h-8 shrink-0"
                />
                <div className="font-extrabold text-white text-sm flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Direct HR — No Consultancy Fees
                </div>
              </div>
              <p className="text-slate-300 leading-relaxed">
                Verified plant, warehouse, ITI, Diploma, 10th/12th &amp; apprentice openings. Never pay any registration charge for job interviews.
              </p>
            </div>
            <div>
              <div className="font-bold text-white mb-2">Popular Categories</div>
              <ul className="space-y-1.5">
                <li><Link href="/?cat=ITI" className="hover:text-white underline">ITI &amp; Diploma Jobs</Link></li>
                <li><Link href="/?cat=10th" className="hover:text-white underline">10th / 12th Pass Company Jobs</Link></li>
                <li><Link href="/?cat=Fresher" className="hover:text-white underline">Fresher Plant &amp; Helper Jobs</Link></li>
              </ul>
            </div>
            <div>
              <div className="font-bold text-white mb-2">DutyPe Network</div>
              <ul className="space-y-1.5">
                <li><a href="https://jobs.dutype.in" className="hover:text-white underline">State Govt Job Alerts (jobs.dutype.in)</a></li>
                <li><a href="https://govtjobsalerts.dutype.in" className="hover:text-white underline">GovtJobAlerts &amp; Tools</a></li>
                <li><a href="https://dutype.in" className="hover:text-white underline">Local Daily Jobs (dutype.in)</a></li>
                <li><a href="https://dutype.in/visitors" className="hover:text-white underline inline-flex items-center gap-1"><PhoneCall className="w-3 h-3" /> Live Visitor Stats</a></li>
              </ul>
            </div>
          </div>
          <div className="bg-[#0A1D30] border-t border-slate-800 py-3 text-center text-[11px] text-slate-400">
            © 2026 DutyPe Direct JobAlerts · jobalerts.dutype.in
          </div>
        </footer>
      </body>
    </html>
  );
}
