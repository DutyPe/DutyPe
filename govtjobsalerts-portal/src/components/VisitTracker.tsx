"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

interface VisitTrackerProps {
  siteKey: string;
}

export function VisitTracker({ siteKey }: VisitTrackerProps) {
  const pathname = usePathname() || "/";

  useEffect(() => {
    const key = `dutype_visit_${siteKey}_${pathname}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // ignore storage errors
    }

    fetch("https://dutype.in/api/portal-visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ site: siteKey, pagePath: pathname }),
      keepalive: true
    }).catch(() => {
      // fail silently
    });
  }, [siteKey, pathname]);

  return null;
}
