"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/ui/error-state";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="px-5 pt-[calc(20px+var(--safe-top))]">
      <ErrorState onRetry={retry} />
    </div>
  );
}
