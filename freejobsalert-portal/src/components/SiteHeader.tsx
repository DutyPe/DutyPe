import Link from "next/link";
import { Download, ExternalLink, MapPin, Zap } from "lucide-react";
import { PLAY_STORE_URL } from "@/lib/lifecycle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 w-full bg-[#0F2942] text-white border-b border-slate-800 shadow-sm">
      {/* Top Bar */}
      <div className="max-w-[1260px] mx-auto px-3 py-2.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
        <div className="flex items-center justify-between gap-3">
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
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-lg sm:text-xl font-extrabold tracking-tight leading-none text-white group-hover:text-amber-300 transition-colors">
                  DutyPe Free Job Alert
                </span>
                <span className="text-[10.5px] font-bold uppercase bg-[#1D4ED8] text-white px-2 py-0.5 rounded-full tracking-wide">
                  freejobsalert.dutype.in
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5 leading-snug">
                All India &amp; State Govt Jobs · TS/AP · SSC · UPSC · Railway · Bank · Admit Cards &amp; Results
              </p>
            </div>
          </Link>
        </div>

        {/* Subdomain Switcher + DutyPe Local Work CTA */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs font-bold">
          <a
            href="https://govtjobsalerts.dutype.in"
            className="bg-white/10 hover:bg-white/20 text-white px-2.5 py-1.5 rounded-lg transition-colors"
          >
            Govt Job Alerts
          </a>
          <a
            href="https://jobalerts.dutype.in"
            className="bg-white/10 hover:bg-white/20 text-white px-2.5 py-1.5 rounded-lg transition-colors"
          >
            Direct HR Jobs
          </a>
          <a
            href="https://dutype.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-[#0F2942] font-extrabold px-3 py-1.5 rounded-lg transition-colors"
          >
            <Zap className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
            <span className="hidden sm:inline">Need Instant Daily Work or Staff? Visit DutyPe.in</span>
            <span className="sm:hidden">Local Daily Jobs · DutyPe.in</span>
            <ExternalLink className="w-3 h-3 shrink-0" />
          </a>
        </div>
      </div>

      {/* Quick Nav Links */}
      <nav aria-label="Primary Categories" className="bg-[#0A1D30] border-t border-slate-800/80">
        <div className="max-w-[1260px] mx-auto px-2 flex items-center justify-between gap-2 overflow-x-auto whitespace-nowrap text-xs sm:text-[13px] font-semibold">
          <ul className="flex items-center gap-0.5">
            <li>
              <Link href="/" className="inline-block px-3 py-2 text-white hover:bg-[#1D4ED8] transition-colors">
                Latest Jobs
              </Link>
            </li>
            <li>
              <Link
                href="/states"
                className="inline-flex items-center gap-1 px-3 py-2 text-amber-300 hover:text-white hover:bg-[#1D4ED8] transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>All States</span>
              </Link>
            </li>
            <li>
              <Link href="/#admit-cards" className="inline-block px-3 py-2 text-slate-200 hover:text-white hover:bg-[#1D4ED8] transition-colors">
                Admit Card
              </Link>
            </li>
            <li>
              <Link href="/#results" className="inline-block px-3 py-2 text-slate-200 hover:text-white hover:bg-[#1D4ED8] transition-colors">
                Results
              </Link>
            </li>
            <li>
              <Link href="/?q=answer%20key#latest-feed" className="inline-block px-3 py-2 text-slate-200 hover:text-white hover:bg-[#1D4ED8] transition-colors">
                Answer Key
              </Link>
            </li>
            <li>
              <Link href="/?q=syllabus#latest-feed" className="inline-block px-3 py-2 text-slate-200 hover:text-white hover:bg-[#1D4ED8] transition-colors">
                Syllabus
              </Link>
            </li>
            <li>
              <Link href="/#tools" className="inline-block px-3 py-2 text-emerald-300 hover:text-white hover:bg-[#1D4ED8] transition-colors">
                Tools
              </Link>
            </li>
          </ul>
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-[#059669] hover:bg-emerald-700 text-white font-bold text-xs px-3 py-1 rounded-md mr-1 shrink-0 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download App</span>
          </a>
        </div>
      </nav>
    </header>
  );
}
