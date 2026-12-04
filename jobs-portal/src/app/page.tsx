import type { Metadata } from "next";
import { getAllJobs, getStateCounts, getTrendingJobs, SITE_URL } from "@/lib/jobs";
import { JobsPortalClient } from "@/components/JobsPortalClient";

export const metadata: Metadata = {
  alternates: {
    canonical: `${SITE_URL}/`
  }
};

export default function HomePage() {
  const jobs = getAllJobs();
  const trendingJobs = getTrendingJobs(9);
  const stateCounts = getStateCounts(jobs);

  return <JobsPortalClient jobs={jobs} trendingJobs={trendingJobs} stateCounts={stateCounts} />;
}
