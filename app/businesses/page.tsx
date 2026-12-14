import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { BusinessesList } from "@/components/businesses/businesses-list";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { RefreshError } from "@/components/ui/refresh-error";
import { getBusinessList } from "@/lib/data";

export default function BusinessesPage() {
  return (
    <div className="px-5 pt-[max(20px,env(safe-area-inset-top))]">
      <h1 className="pt-4 pb-5 text-[34px] leading-tight font-bold tracking-[-0.02em] text-ink">Businesses</h1>
      <Suspense fallback={<ListSkeleton withSearch rows={8} />}>
        <BusinessesData />
      </Suspense>
    </div>
  );
}

async function BusinessesData() {
  const businesses = await getBusinessList().catch((error: unknown) => {
    unstable_rethrow(error); // Let Next handle its own signals; only database errors land here.
    return null;
  });
  return businesses ? <BusinessesList businesses={businesses} /> : <RefreshError />;
}
