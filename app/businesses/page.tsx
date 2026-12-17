import { Plus } from "lucide-react";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { BusinessesList } from "@/components/businesses/businesses-list";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { RefreshError } from "@/components/ui/refresh-error";
import { SandboxBusinesses } from "@/components/data/sandbox-screens";
import { isSandbox } from "@/lib/access";
import { getBusinessList } from "@/lib/data";

export default function BusinessesPage() {
  return (
    <div className="px-5 pt-[calc(20px+var(--safe-top))]">
      <header className="flex items-start justify-between gap-4 pt-4 pb-5">
        <h1 className="text-[34px] leading-tight font-bold tracking-[-0.02em] text-ink">Businesses</h1>
        {/* For leads known before a visit. The center + in the tab bar stays Log visit only. */}
        <Link
          href="/businesses/new"
          aria-label="New business"
          className="mt-1 flex size-11 items-center justify-center rounded-full text-ink focus-visible:outline-2 focus-visible:outline-ink"
        >
          <span className="flex size-[34px] items-center justify-center rounded-full bg-card">
            <Plus size={20} strokeWidth={1.8} aria-hidden />
          </span>
        </Link>
      </header>
      {isSandbox() ? (
        <SandboxBusinesses />
      ) : (
        <Suspense fallback={<ListSkeleton withSearch rows={8} />}>
          <BusinessesData />
        </Suspense>
      )}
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
