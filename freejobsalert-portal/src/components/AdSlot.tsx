"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

export type AdPlacement =
  | "leaderboard"
  | "sidebar"
  | "infeed"
  | "video"
  | "multiplex"
  | "anchor";

interface AdSlotProps {
  placement: AdPlacement;
  className?: string;
  aboveStickyBar?: boolean;
}

const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-5503082977524600";

const SLOT_MAP: Record<AdPlacement, string | undefined> = {
  leaderboard: process.env.NEXT_PUBLIC_AD_SLOT_LEADERBOARD || process.env.NEXT_PUBLIC_AD_SLOT_TOP,
  sidebar: process.env.NEXT_PUBLIC_AD_SLOT_SIDEBAR,
  infeed: process.env.NEXT_PUBLIC_AD_SLOT_INFEED,
  video: process.env.NEXT_PUBLIC_AD_SLOT_VIDEO,
  multiplex: process.env.NEXT_PUBLIC_AD_SLOT_MULTIPLEX,
  anchor: process.env.NEXT_PUBLIC_AD_SLOT_ANCHOR,
};

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
    __dutypeAdSenseFilled?: boolean;
  }
}

export function AdSlot({ placement, className = "", aboveStickyBar = false }: AdSlotProps) {
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);

  const [dismissed, setDismissed] = useState(false);
  const [adSenseStatus, setAdSenseStatus] = useState<"pending" | "filled" | "unfilled">("pending");

  const slotId = SLOT_MAP[placement];

  // Observe AdSense fill status so AdSense takes full priority when ready & Monetag serves seamlessly when unfilled/pending
  useEffect(() => {
    if (!slotId || dismissed) {
      setAdSenseStatus("unfilled");
      return;
    }

    if (!pushedRef.current) {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        pushedRef.current = true;
      } catch {
        setAdSenseStatus("unfilled");
      }
    }

    const el = insRef.current;
    if (!el) return;

    const evaluateStatus = () => {
      const status = el.getAttribute("data-ad-status");
      if (status === "filled") {
        setAdSenseStatus("filled");
        window.__dutypeAdSenseFilled = true;
        window.dispatchEvent(new Event("dutype-adsense-status"));
      } else if (status === "unfilled") {
        setAdSenseStatus("unfilled");
      }
    };

    evaluateStatus();
    const observer = new MutationObserver(evaluateStatus);
    observer.observe(el, { attributes: true, attributeFilter: ["data-ad-status"] });

    // If AdSense stays pending (review mode) or doesn't fill within 2.5s, allow clean Monetag slot fallback
    const fallbackTimer = setTimeout(() => {
      const status = el.getAttribute("data-ad-status");
      if (status !== "filled") {
        setAdSenseStatus("unfilled");
      }
    }, 2500);

    return () => {
      observer.disconnect();
      clearTimeout(fallbackTimer);
    };
  }, [slotId, dismissed]);

  const hasLiveAd = adSenseStatus === "filled";

  if (dismissed || !slotId || adSenseStatus === "unfilled") {
    return null;
  }

  if (placement === "anchor") {
    return (
      <aside
        aria-label="Advertisement"
        className={
          hasLiveAd
            ? `fixed inset-x-0 z-30 md:hidden bg-white/95 backdrop-blur border-t border-slate-200 shadow-lg px-2 py-1 flex items-center justify-center ${
                aboveStickyBar ? "bottom-[60px]" : "bottom-0"
              } ${className}`
            : "fixed bottom-0 left-0 w-full h-0 overflow-hidden opacity-0 pointer-events-none md:hidden"
        }
      >
        <div className="relative w-full max-w-[340px] min-h-[50px] flex items-center justify-center">
          {slotId && (
            <ins
              ref={insRef}
              className="adsbygoogle block w-[320px] h-[50px]"
              data-ad-client={ADSENSE_CLIENT}
              data-ad-slot={slotId}
            />
          )}
          {hasLiveAd && (
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Close bottom ad banner"
              className="absolute -top-3 right-0 bg-[#0F2942] text-white rounded-full p-1 shadow hover:bg-slate-900"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </aside>
    );
  }

  if (placement === "sidebar") {
    return (
      <aside
        aria-label="Advertisement"
        className={
          hasLiveAd
            ? `hidden lg:flex flex-col items-center w-[300px] shrink-0 ${className}`
            : "hidden lg:block w-[300px] h-0 overflow-hidden opacity-0 pointer-events-none shrink-0"
        }
      >
        <div className="sticky top-20 w-[300px] min-h-[250px] bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col items-center shadow-xs">
          {hasLiveAd && (
            <span className="w-full text-center text-[10px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50 border-b border-slate-100 py-1">
              Advertisement
            </span>
          )}
          {slotId && (
            <ins
              ref={insRef}
              className="adsbygoogle block w-[300px] min-h-[250px] lg:min-h-[600px]"
              data-ad-client={ADSENSE_CLIENT}
              data-ad-slot={slotId}
              data-ad-format="auto"
              data-full-width-responsive="true"
            />
          )}
        </div>
      </aside>
    );
  }

  const formatProps: Record<string, string> =
    placement === "video"
      ? { "data-ad-format": "fluid", "data-ad-layout": "in-article" }
      : placement === "multiplex"
        ? { "data-ad-format": "autorelaxed" }
        : { "data-ad-format": "auto", "data-full-width-responsive": "true" };

  const minHeightClass =
    placement === "leaderboard"
      ? "min-h-[50px] md:min-h-[90px]"
      : placement === "video"
        ? "min-h-[280px] max-w-[360px] mx-auto"
        : placement === "multiplex"
          ? "min-h-[180px]"
          : "min-h-[100px]";

  return (
    <aside
      aria-label="Advertisement"
      className={
        hasLiveAd
          ? `w-full bg-white border border-slate-200 rounded-xl overflow-hidden my-3 shadow-xs ${className}`
          : "w-full h-0 overflow-hidden opacity-0 pointer-events-none"
      }
    >
      {hasLiveAd && (
        <div className="px-3 py-1 bg-slate-50 border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center justify-between">
          <span>Advertisement</span>
          <span>Sponsored</span>
        </div>
      )}
      <div className={`w-full flex items-center justify-center ${hasLiveAd ? `p-1.5 ${minHeightClass}` : ""}`}>
        {slotId && (
          <ins
            ref={insRef}
            className="adsbygoogle block w-full"
            style={{ display: "block", width: "100%" }}
            data-ad-client={ADSENSE_CLIENT}
            data-ad-slot={slotId}
            {...formatProps}
          />
        )}
      </div>
    </aside>
  );
}
