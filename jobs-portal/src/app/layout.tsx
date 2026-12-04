import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AdSlot } from "@/components/AdSlot";
import { PortalTopStrip } from "@/components/PortalTopStrip";
import { SmartAppBanner } from "@/components/SmartAppBanner";
import { VisitTracker } from "@/components/VisitTracker";
import { buildWebsiteJsonLd, SITE_URL } from "@/lib/jobs";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "DutyPe Job Alerts 2026 | Free Govt Jobs, All State Sarkari Naukri, Bank, Railway & Results",
    template: "%s | DutyPe Job Alerts",
  },
  description:
    "Fastest All-India & State-wise Govt Job Alerts 2026: TSPSC, APPSC, SSC, UPSC, RRB Railway, IBPS Bank, Police, 10th/12th Pass Jobs, Admit Cards & Results with official Apply Links.",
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-5503082977524600";
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const websiteJsonLd = buildWebsiteJsonLd();

  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <head>
        <meta httpEquiv="Content-Security-Policy" content="upgrade-insecure-requests" />
        <meta name="monetag" content="ca33795d6f16e0d221ea67c207efe876" />
      </head>
      <body className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 antialiased">
        <VisitTracker siteKey="jobs.dutype.in" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        {gaId && (
          <>
            <Script id="ga4-loader" async strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        )}
        <Script
          id="adsense-loader"
          async
          strategy="afterInteractive"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
          crossOrigin="anonymous"
        />

        <SmartAppBanner />
        <SiteHeader />

        <div className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-4 py-4 flex justify-center gap-6">
          <main className="flex-1 min-w-0 max-w-[1060px] space-y-4">
            <PortalTopStrip siteKey="jobs.dutype.in" portalLabel="jobs.dutype.in" />
            <AdSlot placement="leaderboard" />
            {children}
          </main>

          <AdSlot placement="sidebar" />
        </div>

        <AdSlot placement="anchor" aboveStickyBar />
        <SiteFooter />
      </body>
    </html>
  );
}
