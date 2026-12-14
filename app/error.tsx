"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/ui/error-state";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="px-5 pt-[max(20px,env(safe-area-inset-top))]">
      <ErrorState onRetry={retry} />
    </div>
  );
}
