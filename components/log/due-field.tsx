"use client";

import { CalendarDays } from "lucide-react";
import { Field } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import { dateFromKey, dayKey, type DayKey } from "@/lib/dates";

const QUICK = ["Today", "Tomorrow", "Next week"] as const;
type Quick = (typeof QUICK)[number];

function addDays(key: DayKey, days: number): DayKey {
  const d = dateFromKey(key);
  d.setDate(d.getDate() + days);
  return dayKey(d);
}

type DueFieldProps = {
  todayKey: DayKey;
  value: DayKey | null;
  onChange: (value: DayKey | null) => void;
  error?: string;
};

export function DueField({ todayKey, value, onChange, error }: DueFieldProps) {
  const keys: Record<Quick, DayKey> = {
    Today: todayKey,
    Tomorrow: addDays(todayKey, 1),
    "Next week": addDays(todayKey, 7),
  };
  const quick = QUICK.find((q) => keys[q] === value) ?? null;
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-ink">
        Due<span className="sr-only"> (required)</span>
      </p>
      <Segmented label="Due" options={QUICK} value={quick} onChange={(q) => onChange(keys[q])} />
      <Field
        label="Due date"
        hideLabel
        type="date"
        min={todayKey}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
        icon={<CalendarDays size={18} strokeWidth={1.8} />}
        aria-invalid={!!error}
        className="mt-2"
      />
      {error && <p className="mt-2 text-[13px] text-rose-deep">{error}</p>}
    </div>
  );
}
