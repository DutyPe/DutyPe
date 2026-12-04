import type { Metadata } from "next";
import type { ComponentProps } from "react";
import govtJobsRaw from "../../../govtjobsalerts-portal/data/govt-jobs.json";
import { GovtJobsSubpathClient } from "@/components/portals/GovtJobsSubpathClient";
import { SITE_URL } from "@/lib/public-site";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "DutyPe GovtJobAlerts 2026 | New Updates, Upcoming Forms, State & Central Jobs",
  description:
    "Browse verified Government Jobs, State & Central Notifications, Upcoming Forms, Admit Cards, Results, Fees & Official Apply Links on DutyPe.",
  alternates: { canonical: `${SITE_URL}/govtjobsalerts` }
};

export default function GovtJobsAlertsSubpathPage() {
  const jobs = (govtJobsRaw as unknown as ComponentProps<typeof GovtJobsSubpathClient>["jobs"]).slice(0, 120);
  return <GovtJobsSubpathClient jobs={jobs} />;
}
