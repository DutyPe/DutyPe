import { getAllGovtJobs } from "@/lib/govt-jobs";
import { GovtJobsClient } from "@/components/GovtJobsClient";

export default function HomePage() {
  const jobs = getAllGovtJobs();
  return <GovtJobsClient jobs={jobs} />;
}
