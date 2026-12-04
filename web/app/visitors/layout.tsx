import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Live Portal Visitors | DutyPe",
  robots: { index: false, follow: false }
};

export default function VisitorsLayout({ children }: { children: ReactNode }) {
  return children;
}
