"use client";

import { cn } from "@/lib/cn";

type SegmentedProps<T extends string> = {
  label: string;
  options: readonly T[];
  value: T | null;
  onChange: (value: T) => void;
};

export function Segmented<T extends string>({ label, options, value, onChange }: SegmentedProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="flex w-full min-w-0 rounded-chip bg-card p-[3px]">
      {options.map((option) => {
        const selected = option === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option)}
            className={cn(
              "min-h-11 min-w-0 flex-1 rounded-[8px] border px-2 text-[15px] leading-tight break-words transition-[background-color,box-shadow,color] duration-200 ease-brand",
              "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink",
              selected
                ? "border-line bg-surface font-semibold text-ink shadow-sm"
                : "border-transparent text-ink-medium",
            )}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
