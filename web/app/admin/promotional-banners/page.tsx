import { Suspense } from "react";
import { AdminAuthGate } from "@/components/admin/admin-auth-gate";
import { AdminBannersManager } from "@/components/admin/admin-banners-manager";
import { AdminShell } from "@/components/admin-shell";

export const metadata = {
  title: "Admin Banners & Announcements",
  description: "Manage home carousel banners, in-app broadcast alerts, and brand showcases across Worker and Employer apps."
};

export default function AdminPromotionalBannersPage() {
  return (
    <AdminShell
      title="Banners & Announcements"
      description="Design high-converting carousel banners, broadcast in-app announcements, and manage brand showcases across Worker Home & Employer Home."
    >
      <AdminAuthGate>
        <Suspense fallback={<div style={{ padding: 32, textAlign: "center", color: "#64748b" }}>Loading Banners &amp; Announcements...</div>}>
          <AdminBannersManager />
        </Suspense>
      </AdminAuthGate>
    </AdminShell>
  );
}
