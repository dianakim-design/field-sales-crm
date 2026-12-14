"use client";

import type { Priority } from "@/lib/types";
import { cn } from "@/lib/cn";
import { PRIORITIES, PRIORITY_DESCRIPTIONS, PRIORITY_STYLES } from "./priority";

type PriorityOptionProps = {
  value: Priority | null;
  onChange: (value: Priority) => void;
};

/** Four connected cells, P1 to P4, each with a one-line description. */
export function PriorityOption({ value, onChange }: PriorityOptionProps) {
  return (
    <div role="radiogroup" aria-label="Priority" className="grid grid-cols-4 gap-[3px] rounded-chip bg-card p-[3px]">
      {PRIORITIES.map((p) => {
        const selected = p === value;
        const s = PRIORITY_STYLES[p];
        return (
          <button
            key={p}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(p)}
            className={cn(
              "flex min-h-[60px] flex-col items-center justify-center gap-0.5 rounded-[8px] border-[1.5px] px-1 text-center transition-colors duration-200 ease-brand",
              "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink",
              selected ? cn(s.soft, s.stroke, s.text) : "border-transparent text-ink-medium",
            )}
          >
            <span className="text-[15px] font-semibold">{p}</span>
            <span className={cn("text-[11px] leading-tight", selected ? s.text : "text-ink-muted")}>
              {PRIORITY_DESCRIPTIONS[p]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
