import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/jobs";

export const metadata: Metadata = {
  title: "Contact DutyPe Job Alerts",
  description: "Contact DutyPe Job Alerts for notification corrections, feedback, or support.",
  alternates: { canonical: `${SITE_URL}/contact` }
};

export default function ContactPage() {
  return (
    <div className="bg-white border border-slate-300 rounded-lg overflow-hidden shadow-xs">
      <div className="bg-[#0A2540] text-white px-4 py-3 border-b-4 border-fja-red">
        <h1 className="text-lg font-extrabold">Contact Us</h1>
      </div>
      <div className="p-4 sm:p-6 space-y-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
        <p>
          Have feedback, a notification correction, or an official recruitment PDF you would like listed on{" "}
          <strong>DutyPe Job Alerts</strong>?
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Support Email:</strong>{" "}
            <a href="mailto:support@dutype.in" className="text-fja-link font-bold underline">
              support@dutype.in
            </a>
          </li>
          <li>
            <strong>Main Platform:</strong>{" "}
            <a href="https://dutype.in" className="text-fja-link font-bold underline">
              https://dutype.in
            </a>
          </li>
        </ul>
        <p className="pt-2">
          <Link href="/" className="text-fja-link font-bold underline">
            ← Back to Job Alerts Home
          </Link>
        </p>
      </div>
    </div>
  );
}
