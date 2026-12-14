import { LogVisitRoute } from "@/components/log/log-visit-route";

// Soft navigation to /log: the sheet opens over the current screen.
export default function LogVisitModal({ searchParams }: PageProps<"/log">) {
  return <LogVisitRoute mode="modal" searchParams={searchParams} />;
}
