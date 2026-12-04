import { getAllDirectJobs, getDirectStates } from "@/lib/alert-jobs";
import { AlertJobsClient } from "@/components/AlertJobsClient";

export default function HomePage() {
  const jobs = getAllDirectJobs();
  const states = getDirectStates(jobs);
  return <AlertJobsClient jobs={jobs} states={states} />;
}
