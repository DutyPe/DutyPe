import type { Metadata } from "next";
import alertJobsRaw from "../../../jobalerts-portal/data/alert-jobs.json";
import { DirectJobAlertsSubpathClient } from "@/components/portals/DirectJobAlertsSubpathClient";
import { SITE_URL } from "@/lib/public-site";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "DutyPe JobAlerts 2026 | Rozgaar Ab Direct HR Ke Through — Factory, ITI & Company Jobs",
  description:
    "Free Direct HR Company, Factory, ITI, Diploma, 10th/12th Pass & On-Roll Jobs with salary details, benefits, interview location & direct HR numbers.",
  alternates: { canonical: `${SITE_URL}/jobalerts` }
};

export default function JobAlertsSubpathPage() {
  return <DirectJobAlertsSubpathClient jobs={alertJobsRaw.slice(0, 90)} />;
}
