"use client";

import { useEffect, useState } from "react";
import { BarChart3, Download, Eye } from "lucide-react";
import { PLAY_STORE_URL } from "@/lib/lifecycle";

interface PortalStat {
  site: string;
  totalViews: number;
  todayViews: number;
}

interface PortalTopStripProps {
  siteKey: string;
  portalLabel: string;
}

export function PortalTopStrip({ siteKey, portalLabel }: PortalTopStripProps) {
  const [stat, setStat] = useState<PortalStat | null>(null);
  const [networkTotal, setNetworkTotal] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("https://dutype.in/api/portal-visits", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { ok?: boolean; portals?: PortalStat[] };
        if (cancelled || !Array.isArray(data.portals)) return;
        const mine = data.portals.find((p) => p.site === siteKey) || null;
        const sum = data.portals.reduce((acc, p) => acc + (Number(p.totalViews) || 0), 0);
        setStat(mine);
        setNetworkTotal(sum);
      } catch {
        // fail quietly
      }
    };
    const timer = setTimeout(load, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [siteKey]);

  const totalViews = stat?.totalViews ?? 0;
  const todayViews = stat?.todayViews ?? 0;

  return (
    <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 bg-[#059669] text-white font-bold px-2.5 py-1 rounded-full tabular-nums">
          <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse" />
          <Eye className="w-3.5 h-3.5" />
          {totalViews > 0
            ? `${totalViews.toLocaleString("en-IN")} Visited ${portalLabel}`
            : `Live Portal · ${portalLabel}`}
        </span>
        {todayViews > 0 && (
          <span className="font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full tabular-nums">
            +{todayViews.toLocaleString("en-IN")} Active Today
          </span>
        )}
        <a
          href="https://dutype.in/visitors"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-[#0F2942] hover:text-[#1D4ED8] bg-slate-50 hover:bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200 transition-colors tabular-nums"
        >
          <BarChart3 className="w-3.5 h-3.5 text-[#059669]" />
          <span>{networkTotal > 0 ? `Network Traffic (${networkTotal.toLocaleString("en-IN")})` : "Live Traffic"}</span>
        </a>
      </div>

      {/* Download DutyPe App CTA paired with clean transparent logo mark + Google Play badge */}
      <a
        href={PLAY_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2.5 bg-[#059669] hover:bg-emerald-700 text-white font-bold text-xs sm:text-[13px] px-3.5 py-2 rounded-lg shadow-xs transition-colors shrink-0"
      >
        <img
          src="/dutype-logo.webp"
          alt="DutyPe App"
          width={22}
          height={22}
          style={{
            background: "transparent",
            border: "none",
            borderRadius: 0,
            boxShadow: "none",
            objectFit: "contain",
          }}
          className="w-5.5 h-5.5 shrink-0"
        />
        <span>Download DutyPe App · Govt &amp; Local Jobs in 1 App</span>
        <span className="hidden sm:inline-flex items-center gap-1 bg-black/25 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide">
          ▶ Google Play
        </span>
        <Download className="w-3.5 h-3.5 shrink-0 sm:hidden" />
      </a>
    </div>
  );
}
