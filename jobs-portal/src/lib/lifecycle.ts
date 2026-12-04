export type LifecycleStatus = "NEW" | "ACTIVE" | "CLOSING_SOON" | "EXPIRED";

export interface JobLifecycleInfo {
  status: LifecycleStatus;
  isExpired: boolean;
  isNew: boolean;
  isClosingSoon: boolean;
  hoursLeft: number | null;
  daysLeft: number | null;
  badgeText: string | null;
  closedDateText: string;
}

export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.dutype.app";

const IST_OFFSET_MS = 330 * 60 * 1000;
const FORTY_EIGHT_HOURS_MS = 48 * 60 * 60 * 1000;

export function parseIsoFromDateStr(raw?: string): string {
  const txt = String(raw || "").trim();
  if (!txt || /check notification|to be announced|ongoing|n\/?a|various/i.test(txt)) return "";
  const isoMatch = txt.match(/\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2].padStart(2, "0")}-${isoMatch[3].padStart(2, "0")}`;
  }
  const dmyMatch = txt.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](20\d{2})\b/);
  if (dmyMatch) {
    return `${dmyMatch[3]}-${dmyMatch[2].padStart(2, "0")}-${dmyMatch[1].padStart(2, "0")}`;
  }
  const months: Record<string, string> = {
    jan: "01", january: "01", feb: "02", february: "02", mar: "03", march: "03",
    apr: "04", april: "04", may: "05", jun: "06", june: "06", jul: "07", july: "07",
    aug: "08", august: "08", sep: "09", sept: "09", september: "09",
    oct: "10", october: "10", nov: "11", november: "11", dec: "12", december: "12",
  };
  const named = txt.match(/\b(\d{1,2})\s+([A-Za-z]{3,9})[,\s]+(20\d{2})\b/);
  if (named && months[named[2].toLowerCase()]) {
    return `${named[3]}-${months[named[2].toLowerCase()]}-${named[1].padStart(2, "0")}`;
  }
  return "";
}

export function formatIsoToDDMMYYYY(iso?: string, fallbackText?: string): string {
  const cleanIso = parseIsoFromDateStr(iso);
  if (cleanIso) {
    const [y, m, d] = cleanIso.split("-");
    return `${d}/${m}/${y}`;
  }
  return fallbackText || "Official Schedule";
}

export function parseIstEndOfDayMs(lastDateISO?: string, lastDateText?: string): number | null {
  const iso = parseIsoFromDateStr(lastDateISO) || parseIsoFromDateStr(lastDateText);
  if (!iso) return null;
  const ms = Date.parse(`${iso}T23:59:59+05:30`);
  return Number.isNaN(ms) ? null : ms;
}

export function parseIstStartMs(postDateISO?: string): number {
  const iso = parseIsoFromDateStr(postDateISO);
  if (!iso) return 0;
  const ms = Date.parse(`${iso}T00:00:00+05:30`);
  return Number.isNaN(ms) ? 0 : ms;
}

export function isTodayInIst(postDateISO?: string, nowMs = Date.now()): boolean {
  const iso = parseIsoFromDateStr(postDateISO);
  if (!iso) return false;
  const todayIst = new Date(nowMs + IST_OFFSET_MS).toISOString().slice(0, 10);
  return iso === todayIst;
}

export function evaluateJobLifecycle(
  postDateISO?: string,
  lastDateISO?: string,
  lastDateText?: string,
  nowMs = Date.now()
): JobLifecycleInfo {
  const startMs = parseIstStartMs(postDateISO);
  const endMs = parseIstEndOfDayMs(lastDateISO, lastDateText);
  const closedDateText = formatIsoToDDMMYYYY(lastDateISO || lastDateText, lastDateText || "Check Notification");

  if (endMs !== null) {
    const diff = endMs - nowMs;
    if (diff <= 0) {
      return {
        status: "EXPIRED",
        isExpired: true,
        isNew: false,
        isClosingSoon: false,
        hoursLeft: 0,
        daysLeft: 0,
        badgeText: `Applications Closed on ${closedDateText}`,
        closedDateText,
      };
    }
    if (diff <= FORTY_EIGHT_HOURS_MS) {
      const hoursLeft = Math.max(1, Math.ceil(diff / (60 * 60 * 1000)));
      const daysLeft = diff <= 24 * 60 * 60 * 1000 ? 1 : 2;
      const badgeText = hoursLeft <= 24 ? `Closing Soon • ${hoursLeft}h left` : "Closing Soon • 1 Day Left";
      return {
        status: "CLOSING_SOON",
        isExpired: false,
        isNew: startMs > 0 && nowMs - startMs <= FORTY_EIGHT_HOURS_MS,
        isClosingSoon: true,
        hoursLeft,
        daysLeft,
        badgeText,
        closedDateText,
      };
    }
  }

  const isRecent = startMs > 0 && nowMs - startMs <= FORTY_EIGHT_HOURS_MS;
  return {
    status: isRecent ? "NEW" : "ACTIVE",
    isExpired: false,
    isNew: isRecent,
    isClosingSoon: false,
    hoursLeft: endMs ? Math.ceil((endMs - nowMs) / (60 * 60 * 1000)) : null,
    daysLeft: endMs ? Math.ceil((endMs - nowMs) / (24 * 60 * 60 * 1000)) : null,
    badgeText: isRecent ? "NEW" : null,
    closedDateText,
  };
}
