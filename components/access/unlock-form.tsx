"use client";

import { useActionState } from "react";
import { unlock, type UnlockState } from "@/app/actions/access";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

export function UnlockForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<UnlockState, FormData>(unlock, null);
  return (
    <form action={action} className="mt-8 rounded-card bg-surface p-5 shadow-sm">
      <input type="hidden" name="next" value={next} />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        autoFocus
        required
        aria-invalid={!!state?.error}
        aria-describedby={state?.error ? "unlock-error" : undefined}
      />
      {state?.error && (
        <p id="unlock-error" role="alert" className="mt-2 text-[13px] text-rose-deep">
          {state.error}
        </p>
      )}
      <Button type="submit" className="mt-5 w-full" disabled={pending} aria-busy={pending}>
        {pending ? "Signing in" : "Sign in"}
      </Button>
      <p className="mt-4 text-center text-[13px] text-ink-muted">You stay signed in on this device for 30 days.</p>
    </form>
  );
}
