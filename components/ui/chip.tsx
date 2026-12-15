"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

type ChipProps = {
  label: string;
  selected: boolean;
  onToggle: () => void;
  /** Multi select shows a checkbox and acts as a checkbox. */
  multi?: boolean;
};

export function Chip({ label, selected, onToggle, multi = false }: ChipProps) {
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onToggle}
      className={cn(
        "inline-flex min-h-11 max-w-full items-center gap-2 rounded-chip px-3.5 py-2 text-left text-[15px] leading-snug transition-colors duration-200 ease-brand",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
        selected
          ? "border-[1.5px] border-ink bg-card font-semibold text-ink"
          : "border border-line bg-surface text-ink-medium",
      )}
    >
      {multi && (
        <span
          aria-hidden
          className={cn(
            "flex size-[15px] shrink-0 items-center justify-center rounded-[4px] transition-colors duration-200",
            selected ? "bg-rose text-surface" : "border border-ink-soft bg-surface",
          )}
        >
          {selected && <Check size={11} strokeWidth={3} />}
        </span>
      )}
      <span className="min-w-0 break-words">{label}</span>
    </button>
  );
}

type ChipGroupProps = {
  label: string;
  options: readonly string[];
} & (
  | { multi?: false; value: string | null; onChange: (value: string | null) => void }
  | { multi: true; value: string[]; onChange: (value: string[]) => void }
);

/** A wrapping set of chips. Single select can be cleared by tapping the selected chip. */
export function ChipGroup(props: ChipGroupProps) {
  const { label, options } = props;
  return (
    <div role={props.multi ? "group" : "radiogroup"} aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        if (props.multi) {
          const selected = props.value.includes(option);
          return (
            <Chip
              key={option}
              multi
              label={option}
              selected={selected}
              onToggle={() =>
                props.onChange(selected ? props.value.filter((v) => v !== option) : [...props.value, option])
              }
            />
          );
        }
        const selected = props.value === option;
        return (
          <Chip
            key={option}
            label={option}
            selected={selected}
            onToggle={() => props.onChange(selected ? null : option)}
          />
        );
      })}
    </div>
  );
}
