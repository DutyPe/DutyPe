import type { Metadata } from "next";
import { ReactNode } from "react";
import "./admin-enterprise.css";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false
  }
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return children;
}
