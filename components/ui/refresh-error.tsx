"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ErrorState } from "./error-state";

/** Database error inside a screen, below its header. Try again reloads the screen's data. */
export function RefreshError() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return <ErrorState busy={pending} onRetry={() => startTransition(() => router.refresh())} />;
}
