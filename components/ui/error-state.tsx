"use client";

import { Button } from "./button";

export function ErrorState({ onRetry, busy = false }: { onRetry: () => void; busy?: boolean }) {
  return (
    <div role="alert" className="mt-6 rounded-card bg-surface px-5 py-8 text-center shadow-sm">
      <p className="text-base font-medium text-ink">Couldn&apos;t reach the database. Try again.</p>
      <Button variant="secondary" className="mt-5" onClick={onRetry} disabled={busy} aria-busy={busy}>
        {busy ? "Trying again" : "Try again"}
      </Button>
    </div>
  );
}
