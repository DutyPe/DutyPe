import Link from "next/link";
import { CATEGORIES, CATEGORY_ANCHORS } from "@/lib/jobs";
import { PLAY_STORE_URL } from "@/lib/lifecycle";

const FOOTER_STATES = [
  { name: "Telangana Govt Jobs", slug: "telangana" },
  { name: "Andhra Pradesh Govt Jobs", slug: "andhra-pradesh" },
  { name: "Karnataka Govt Jobs", slug: "karnataka" },
  { name: "Maharashtra Govt Jobs", slug: "maharashtra" },
  { name: "Uttar Pradesh Govt Jobs", slug: "uttar-pradesh" },
  { name: "Tamil Nadu Govt Jobs", slug: "tamil-nadu" },
  { name: "Delhi Govt Jobs", slug: "delhi" },
  { name: "Bihar Govt Jobs", slug: "bihar" },
];

export function SiteFooter() {
  return (
    <footer className="bg-[#0F2942] text-slate-200 border-t-4 border-[#1D4ED8] mt-10 text-xs pb-24 md:pb-4">
      <div className="max-w-[1260px] mx-auto px-4 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div>
          <div className="flex items-center gap-2.5 mb-2.5">
            <img
              src="/dutype-logo.webp"
              alt="DutyPe"
              width={32}
              height={32}
              style={{
                background: "transparent",
                border: "none",
                borderRadius: 0,
                boxShadow: "none",
                objectFit: "contain",
              }}
              className="w-8 h-8 shrink-0"
            />
            <h2 className="text-white font-extrabold text-sm">DutyPe Free Job Alert</h2>
          </div>
          <p className="leading-relaxed text-slate-300">
            Daily Free Job Alert 2026 notifications covering SSC, UPSC, RRB Railway, IBPS Bank, Defence, TSPSC, APPSC,
            10th/12th Pass, Graduate &amp; ITI/Diploma Sarkari openings.
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            <a
              href="https://dutype.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-amber-400 text-[#0F2942] font-bold px-3 py-1.5 rounded-lg hover:bg-amber-300 transition-colors"
            >
              Local Daily Jobs · DutyPe.in →
            </a>
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-[#059669] text-white font-bold px-3 py-1.5 rounded-lg hover:bg-emerald-700 transition-colors"
            >
              Download App
            </a>
          </div>
        </div>

        <div>
          <h2 className="text-white font-bold text-sm mb-2">Jobs By State</h2>
          <ul className="space-y-1.5">
            {FOOTER_STATES.map((st) => (
              <li key={st.slug}>
                <Link href={`/states/${st.slug}`} className="hover:text-amber-300 hover:underline">
                  {st.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/states" className="text-amber-300 font-bold hover:underline">
                View All 28 States &amp; UTs →
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-white font-bold text-sm mb-2">Categories</h2>
          <ul className="space-y-1.5">
            {CATEGORIES.map((cat) => (
              <li key={cat}>
                <Link href={`/#${CATEGORY_ANCHORS[cat]}`} className="hover:text-amber-300 hover:underline">
                  {cat}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-white font-bold text-sm mb-2">Information &amp; Network</h2>
          <ul className="space-y-1.5 mb-3">
            <li><a href="https://govtjobsalerts.dutype.in" className="hover:text-amber-300 hover:underline">GovtJobAlerts &amp; Tools</a></li>
            <li><a href="https://jobalerts.dutype.in" className="hover:text-amber-300 hover:underline">Direct HR Company Jobs</a></li>
            <li><Link href="/about" className="hover:text-amber-300 hover:underline">About DutyPe Job Alerts</Link></li>
            <li><Link href="/contact" className="hover:text-amber-300 hover:underline">Contact Us (support@dutype.in)</Link></li>
            <li><Link href="/privacy" className="hover:text-amber-300 hover:underline">Privacy Policy &amp; Ad Disclosure</Link></li>
            <li><a href="/sitemap.xml" className="hover:text-amber-300 hover:underline">XML Sitemap</a></li>
          </ul>
          <p className="leading-relaxed text-[11px] text-slate-400">
            Always verify details directly on the linked official recruitment PDF before submitting applications.
          </p>
        </div>
      </div>

      <div className="bg-[#0A1D30] py-3 text-center text-[11px] text-slate-300 border-t border-slate-800">
        © 2026 DutyPe Free Job Alert · freejobsalert.dutype.in · All rights reserved.
      </div>
    </footer>
  );
}
