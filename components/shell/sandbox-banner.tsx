"use client";

import { RotateCcw } from "lucide-react";
import { useSandbox } from "@/components/data/data-provider";
import { useToast } from "@/components/ui/toast";

/** Top of the public demo: says where changes go, and puts the seed back on Reset. */
export function SandboxBanner() {
  const sandbox = useSandbox();
  const toast = useToast();

  function reset() {
    if (!sandbox) return;
    const previous = sandbox.reset();
    toast({
      message: "Demo data reset.",
      action: { label: "Undo", onAction: () => sandbox.restore(previous) },
    });
  }

  return (
    <div className="sticky top-0 z-20 flex items-center gap-3 bg-rose-mist pt-[calc(4px+env(safe-area-inset-top))] pr-2 pb-1 pl-5">
      <p className="min-w-0 flex-1 text-[13px] font-medium text-rose-deep">Demo · Changes stay on this device</p>
      <button
        type="button"
        onClick={reset}
        className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-chip px-3 text-[13px] font-semibold text-rose-deep transition-colors duration-200 ease-brand hover:bg-rose-soft focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-rose-deep"
      >
        <RotateCcw size={14} strokeWidth={2} aria-hidden />
        Reset
      </button>
    </div>
  );
}
