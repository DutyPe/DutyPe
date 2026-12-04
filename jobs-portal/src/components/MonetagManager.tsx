"use client";

import { useEffect, useRef } from "react";

interface MonetagManagerProps {
  siteKey: "jobs.dutype.in" | "govtjobsalerts.dutype.in" | "jobalerts.dutype.in";
}

declare global {
  interface Window {
    __dutypeAdSenseFilled?: boolean;
  }
}

const ENV_INPAGE_PUSH_ZONE =
  process.env.NEXT_PUBLIC_MONETAG_IPP_ZONE ||
  process.env.NEXT_PUBLIC_MONETAG_INPAGE_ZONE ||
  "";
const ENV_VIGNETTE_ZONE =
  process.env.NEXT_PUBLIC_MONETAG_VIGNETTE_ZONE || "";
const ENV_MULTITAG_ZONE =
  process.env.NEXT_PUBLIC_MONETAG_MULTITAG_ZONE || "";
const ENABLE_MULTITAG =
  process.env.NEXT_PUBLIC_MONETAG_ENABLE_MULTITAG === "true";

const DEFAULT_SUBDOMAIN_ZONES: Record<
  MonetagManagerProps["siteKey"],
  { inPagePush: string; vignette: string; multitag: string }
> = {
  "govtjobsalerts.dutype.in": {
    inPagePush: "12394227",
    vignette: "12394240",
    multitag: "12394231",
  },
  "jobs.dutype.in": {
    inPagePush: "12394249",
    vignette: "12394250",
    multitag: "12394243",
  },
  "jobalerts.dutype.in": {
    inPagePush: "12393817",
    vignette: "12393822",
    multitag: "12394252",
  },
};

// AdSense-safe delay (1.2s or first interaction); Multitag disabled by default to protect AdSense review
const INPAGE_PUSH_DELAY_MS = 1200;

const MONETAG_SCRIPT_URLS = {
  inPagePush: "https://nap5k.com/tag.min.js",
  vignette: "https://n6wxm.com/vignette.min.js",
  multitag: "https://quge5.com/88/tag.min.js",
} as const;

function injectMonetagScript(id: string, scriptUrl: string, zoneId: string) {
  if (!zoneId || document.getElementById(id)) return;
  const s = document.createElement("script");
  s.id = id;
  s.async = true;
  s.dataset.cfasync = "false";
  s.dataset.zone = zoneId;
  s.src = scriptUrl;
  (document.body || document.documentElement).appendChild(s);
}

/**
 * Loads AdSense-safe Monetag formats (In-Page Push via nap5k.com/tag.min.js & Vignette Banner via n6wxm.com/vignette.min.js,
 * plus optional env-gated Multitag). Yields if Google AdSense fills slots cleanly.
 */
export function MonetagManager({ siteKey }: MonetagManagerProps) {
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const defaults = DEFAULT_SUBDOMAIN_ZONES[siteKey];
    const inPagePushZone = ENV_INPAGE_PUSH_ZONE || defaults.inPagePush;
    const vignetteZone = ENV_VIGNETTE_ZONE || defaults.vignette;
    const multitagZone = ENV_MULTITAG_ZONE || defaults.multitag;

    if (!inPagePushZone && !vignetteZone && !(ENABLE_MULTITAG && multitagZone)) return;

    let activated = false;
    const interactionEvents: Array<keyof WindowEventMap> = ["pointerdown", "keydown", "scroll"];

    const activateMonetag = () => {
      if (activated) return;
      activated = true;
      clearTimeout(timer);
      interactionEvents.forEach((evt) => window.removeEventListener(evt, activateMonetag));

      if (window.__dutypeAdSenseFilled) return;

      if (inPagePushZone) {
        injectMonetagScript(
          "dutype-monetag-inpage-push",
          MONETAG_SCRIPT_URLS.inPagePush,
          inPagePushZone
        );
      }

      if (vignetteZone) {
        injectMonetagScript(
          "dutype-monetag-vignette",
          MONETAG_SCRIPT_URLS.vignette,
          vignetteZone
        );
      }

      if (ENABLE_MULTITAG && multitagZone) {
        injectMonetagScript(
          "dutype-monetag-multitag",
          MONETAG_SCRIPT_URLS.multitag,
          multitagZone
        );
      }
    };

    const timer = setTimeout(activateMonetag, INPAGE_PUSH_DELAY_MS);
    interactionEvents.forEach((evt) =>
      window.addEventListener(evt, activateMonetag, { passive: true, once: true })
    );

    const onAdSenseStatus = () => {
      if (window.__dutypeAdSenseFilled) {
        clearTimeout(timer);
        interactionEvents.forEach((evt) => window.removeEventListener(evt, activateMonetag));
      }
    };
    window.addEventListener("dutype-adsense-status", onAdSenseStatus);

    return () => {
      clearTimeout(timer);
      interactionEvents.forEach((evt) => window.removeEventListener(evt, activateMonetag));
      window.removeEventListener("dutype-adsense-status", onAdSenseStatus);
    };
  }, [siteKey]);

  return null;
}
