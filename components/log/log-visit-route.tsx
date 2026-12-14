import { Suspense } from "react";
import { LogVisitSheet } from "./log-visit-sheet";

type Props = { mode: "modal" | "page"; searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Log visit sheet. Used by the intercepted route and the direct /log page. The sheet loads its own list. */
export function LogVisitRoute({ mode, searchParams }: Props) {
  return (
    <Suspense fallback={<LogVisitSheet mode={mode} lockedId={undefined} />}>
      <LogVisitWithParams mode={mode} searchParams={searchParams} />
    </Suspense>
  );
}

async function LogVisitWithParams({ mode, searchParams }: Props) {
  const query = await searchParams;
  const lockedId = typeof query.business === "string" ? query.business : null;
  return <LogVisitSheet mode={mode} lockedId={lockedId} />;
}
