"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Briefcase,
  Clock,
  ExternalLink,
  FileText,
  PhoneCall,
  Share2,
} from "lucide-react";
import { evaluateJobLifecycle, PLAY_STORE_URL } from "@/lib/lifecycle";

interface DetailHeroActionsProps {
  title: string;
  shareUrl: string;
  postDateISO?: string;
  lastDateISO?: string;
  lastDateText?: string;
  applyOnlineUrl?: string;
  pdfUrl?: string;
  hrPhone?: string;
  mode: "govt" | "direct";
}

export function DetailHeroActions({
  title,
  shareUrl,
  postDateISO,
  lastDateISO,
  lastDateText,
  applyOnlineUrl,
  pdfUrl,
  hrPhone,
  mode,
}: DetailHeroActionsProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  const life = evaluateJobLifecycle(postDateISO, lastDateISO, lastDateText, nowMs);
  const whatsappShareHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(
    `${title} — Check details & Apply Link on DutyPe: ${shareUrl}`
  )}`;

  const primaryHref = applyOnlineUrl || pdfUrl || "#";
  const safePdfHref = pdfUrl || applyOnlineUrl || "#";

  return (
    <>
      <div className="space-y-3">
        {/* Status Banner */}
        {life.isExpired ? (
          <div className="bg-red-50 border-2 border-[#DC2626] rounded-xl p-3.5 flex items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-extrabold text-[#DC2626]">
                  Applications Closed on {life.closedDateText}
                </div>
                <p className="text-xs text-slate-700 mt-0.5">
                  The official deadline for this notification has passed. Check similar active openings below.
                </p>
              </div>
            </div>
            <Link
              href="/#latest-feed"
              className="bg-[#0F2942] hover:bg-[#1D4ED8] text-white font-bold text-xs px-3 py-2 rounded-lg shrink-0 transition-colors"
            >
              Browse Active Jobs →
            </Link>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {life.isClosingSoon ? (
              <span className="inline-flex items-center gap-1.5 bg-[#DC2626] text-white font-extrabold px-3 py-1 rounded-full animate-pulse tabular-nums">
                <Clock className="w-3.5 h-3.5" /> {life.badgeText}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-[#059669] border border-emerald-200 font-bold px-3 py-1 rounded-full tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                {lastDateText && !/check/i.test(lastDateText)
                  ? `Applications Open · Last Date: ${lastDateText}`
                  : "Applications Open"}
              </span>
            )}
          </div>
        )}

        {/* Top CTA Row */}
        <div className="flex flex-wrap items-center gap-2.5">
          {mode === "govt" ? (
            <>
              {life.isExpired ? (
                <button
                  type="button"
                  disabled
                  className="inline-flex items-center gap-1.5 bg-slate-300 text-slate-600 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-lg cursor-not-allowed"
                >
                  <span>Applications Closed</span>
                </button>
              ) : (
                <a
                  href={primaryHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#059669] hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-lg shadow-xs transition-colors"
                >
                  <span>Apply Online</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}

              <a
                href={safePdfHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#0F2942] hover:bg-[#1D4ED8] text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-lg transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span>Download Notification PDF</span>
              </a>
            </>
          ) : (
            <>
              {hrPhone && !life.isExpired && (
                <a
                  href={`tel:+91${hrPhone}`}
                  className="inline-flex items-center gap-1.5 bg-[#059669] hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-lg shadow-xs transition-colors"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Call HR (+91 {hrPhone})</span>
                </a>
              )}
              {life.isExpired ? (
                <button
                  type="button"
                  disabled
                  className="inline-flex items-center gap-1.5 bg-slate-300 text-slate-600 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-lg cursor-not-allowed"
                >
                  <span>Hiring Closed</span>
                </button>
              ) : (
                <a
                  href="https://dutype.in/worker"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#0F2942] hover:bg-[#1D4ED8] text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-lg transition-colors"
                >
                  <Briefcase className="w-4 h-4" />
                  <span>Apply Now via DutyPe</span>
                </a>
              )}
            </>
          )}

          <a
            href={whatsappShareHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-[#059669] border border-emerald-300 font-bold text-xs sm:text-sm px-3.5 py-2.5 rounded-lg transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>Share on WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Sticky Mobile Bottom Action Bar (md:hidden) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 shadow-lg px-2.5 py-2 flex items-center gap-2">
        {mode === "govt" ? (
          <>
            <a
              href={safePdfHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1 bg-slate-100 text-[#0F2942] font-bold text-[11px] py-2.5 px-2 rounded-lg border border-slate-200 truncate"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Notification PDF</span>
            </a>
            {life.isExpired ? (
              <button
                type="button"
                disabled
                className="flex-1 bg-slate-300 text-slate-600 font-bold text-[11px] py-2.5 px-2 rounded-lg cursor-not-allowed"
              >
                Closed
              </button>
            ) : (
              <a
                href={primaryHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1 bg-[#059669] text-white font-extrabold text-[11.5px] py-2.5 px-2 rounded-lg truncate"
              >
                <span>⚡ Apply Online</span>
              </a>
            )}
            <a
              href={whatsappShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 bg-[#0F2942] text-white font-bold text-[11px] py-2.5 px-3 rounded-lg shrink-0"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </a>
          </>
        ) : (
          <>
            {hrPhone ? (
              <a
                href={`tel:+91${hrPhone}`}
                className="flex-1 inline-flex items-center justify-center gap-1 bg-[#059669] text-white font-extrabold text-[11.5px] py-2.5 px-2 rounded-lg truncate"
              >
                <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                <span>Call HR</span>
              </a>
            ) : (
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1 bg-[#059669] text-white font-extrabold text-[11.5px] py-2.5 px-2 rounded-lg truncate"
              >
                <span>Get App</span>
              </a>
            )}
            <a
              href="https://dutype.in/worker"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1 bg-[#1D4ED8] text-white font-bold text-[11.5px] py-2.5 px-2 rounded-lg truncate"
            >
              <span>⚡ Apply Now</span>
            </a>
            <a
              href={whatsappShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 bg-[#0F2942] text-white font-bold text-[11px] py-2.5 px-3 rounded-lg shrink-0"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </a>
          </>
        )}
      </div>
    </>
  );
}

export function DetailCommunityAlertRow() {
  return (
    <tr className="bg-emerald-50/50">
      <td className="font-extrabold text-[#0F2942]">
        <div className="flex items-center gap-2">
          <img
            src="/dutype-logo.webp"
            alt="DutyPe"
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
          <span>Join DutyPe WhatsApp Alerts &amp; Get Android App</span>
        </div>
      </td>
      <td className="text-center">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <a
            href="https://dutype.in/join"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 bg-[#059669] hover:bg-emerald-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg"
          >
            Join WhatsApp / Telegram
          </a>
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 bg-[#0F2942] hover:bg-[#1D4ED8] text-white font-bold text-xs px-3 py-1.5 rounded-lg"
          >
            Get Alerts on DutyPe App
          </a>
        </div>
      </td>
    </tr>
  );
}
