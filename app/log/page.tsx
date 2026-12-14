import { LogVisitRoute } from "@/components/log/log-visit-route";
import { TodayRoute } from "@/components/today/today-route";

// Opened directly (shared link or refresh): show the sheet over Today.
export default function LogVisitPage({ searchParams }: PageProps<"/log">) {
  return (
    <>
      <TodayRoute />
      <LogVisitRoute mode="page" searchParams={searchParams} />
    </>
  );
}
