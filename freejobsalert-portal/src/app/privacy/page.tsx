import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/jobs";

export const metadata: Metadata = {
  title: "Privacy Policy & Advertising Disclosure",
  description: "Privacy Policy, cookie/AdSense disclosure, and editorial disclaimer for DutyPe Job Alerts.",
  alternates: { canonical: `${SITE_URL}/privacy` }
};

export default function PrivacyPage() {
  return (
    <div className="bg-white border border-slate-300 rounded-lg overflow-hidden shadow-xs">
      <div className="bg-[#0A2540] text-white px-4 py-3 border-b-4 border-fja-red">
        <h1 className="text-lg font-extrabold">Privacy Policy &amp; Advertising Disclosure</h1>
      </div>
      <div className="p-4 sm:p-6 space-y-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
        <p>
          <strong>DutyPe Job Alerts (jobs.dutype.in)</strong> does not require account registration or charge any fees to
          browse public government recruitment alerts.
        </p>
        <h2 className="font-bold text-sm text-[#0A2540]">Google AdSense &amp; Third-Party Advertising</h2>
        <p>
          Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits to this
          website or other websites. Google&apos;s use of advertising cookies enables it and its partners to serve ads
          based on visits to this site and/or other sites on the Internet. Users may opt out of personalized
          advertising by visiting{" "}
          <a
            href="https://www.google.com/settings/ads"
            target="_blank"
            rel="noopener noreferrer"
            className="text-fja-link underline"
          >
            Google Ads Settings
          </a>
          .
        </p>
        <h2 className="font-bold text-sm text-[#0A2540]">Editorial Disclaimer</h2>
        <p>
          DutyPe Job Alerts summarizes public recruitment announcements for quick reference. Always confirm eligibility,
          dates, and fee rules on the official board PDF before submitting an application.
        </p>
        <p className="pt-2">
          <Link href="/" className="text-fja-link font-bold underline">
            ← Back to Job Alerts Home
          </Link>
        </p>
      </div>
    </div>
  );
}
