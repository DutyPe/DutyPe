"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { PLAY_STORE_URL } from "@/lib/lifecycle";

export function SmartAppBanner() {
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("dutype_smart_app_dismissed") === "1") return;
    } catch {
      // ignore storage restrictions
    }
    setDismissed(false);
  }, []);

  if (dismissed) return null;

  return (
    <div className="md:hidden bg-[#0F2942] text-white border-b border-slate-700 px-3 py-2 flex items-center justify-between gap-2.5">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={() => {
            setDismissed(true);
            try {
              sessionStorage.setItem("dutype_smart_app_dismissed", "1");
            } catch {
              // ignore
            }
          }}
          aria-label="Dismiss app install banner"
          className="text-slate-300 hover:text-white p-0.5 shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
        <img
          src="/dutype-logo.webp"
          alt="DutyPe App"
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
        <div className="min-w-0">
          <div className="text-xs font-bold leading-tight truncate">DutyPe App · Govt &amp; Local Jobs</div>
          <div className="text-[10.5px] text-slate-300 truncate">Instant exam, admit card &amp; daily shift alerts</div>
        </div>
      </div>

      <a
        href={PLAY_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 bg-[#059669] hover:bg-emerald-700 text-white font-bold text-[11px] px-2.5 py-1.5 rounded-md shrink-0 transition-colors"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Get App</span>
      </a>
    </div>
  );
}
