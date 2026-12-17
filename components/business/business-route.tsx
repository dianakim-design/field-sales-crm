import { notFound, unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { SandboxBusiness } from "@/components/data/sandbox-screens";
import { isSandbox } from "@/lib/access";
import { getBusinessDetail } from "@/lib/data";
import { BusinessDetailView, DetailError, DetailSkeleton } from "./business-detail";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Business detail with its data and a skeleton while it loads. */
export function BusinessRoute(props: Props) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <BusinessData {...props} />
    </Suspense>
  );
}

async function BusinessData({ params, searchParams }: Props) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const from = query.from === "businesses" ? "businesses" : "today";
  if (isSandbox()) return <SandboxBusiness id={id} from={from} />;
  const detail = await getBusinessDetail(id).catch((error: unknown) => {
    unstable_rethrow(error); // Let Next handle its own signals; only database errors land here.
    return "failed" as const;
  });
  if (detail === "failed") return <DetailError from={from} />;
  if (!detail) notFound();
  return <BusinessDetailView detail={detail} from={from} />;
}
