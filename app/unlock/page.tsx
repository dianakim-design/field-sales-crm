import type { Metadata } from "next";
import { Suspense } from "react";
import { UnlockForm } from "@/components/access/unlock-form";
import { safeNext } from "@/lib/access";

export const metadata: Metadata = { title: "Sign in · Field Sales CRM" };

/** Password screen. proxy.ts sends every visitor without the access cookie here. */
export default function UnlockPage({ searchParams }: PageProps<"/unlock">) {
  return (
    <div className="px-5 pt-[max(72px,env(safe-area-inset-top))]">
      <h1 className="text-[34px] leading-tight font-bold tracking-[-0.02em] text-ink">Field Sales CRM</h1>
      <p className="mt-2 text-[15px] text-ink-muted">Enter the team password to continue.</p>
      <Suspense fallback={<UnlockForm next="/" />}>
        <UnlockWithNext searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function UnlockWithNext({ searchParams }: Pick<PageProps<"/unlock">, "searchParams">) {
  const { next } = await searchParams;
  return <UnlockForm next={safeNext(next)} />;
}
