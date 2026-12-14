"use client";

import { Check } from "lucide-react";
import type { Priority } from "@/lib/types";
import { cn } from "@/lib/cn";
import { PRIORITY_STYLES } from "./priority";

type PriorityRingProps = {
  priority: Priority | null;
  done?: boolean;
  /** Without onToggle the ring is decorative. */
  onToggle?: () => void;
  label?: string;
};

export function PriorityRing({ priority, done = false, onToggle, label }: PriorityRingProps) {
  const s = PRIORITY_STYLES[priority ?? "P4"];
  const ring = (
    <span
      aria-hidden
      className={cn(
        "flex size-[22px] items-center justify-center rounded-full border-2 transition-colors duration-200 ease-brand",
        s.stroke,
        done ? cn(s.fill, "text-surface") : "bg-surface",
      )}
    >
      {done && <Check size={13} strokeWidth={3} />}
    </span>
  );
  if (!onToggle) return ring;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      aria-label={label}
      onClick={onToggle}
      className="-m-[11px] flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-ink"
    >
      {ring}
    </button>
  );
}
