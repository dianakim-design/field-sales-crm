"use client";

import { formatShortDate, formatTime, parseLocal } from "@/lib/dates";
import { useHydrated } from "@/lib/use-hydrated";

type LocalDateProps = {
  iso: string;
  /** "short": "Dec 4". "short-time": "Dec 4, 3:15 PM" (time only if set). */
  format?: "short" | "short-time";
};

/** Formats a timestamp in the rep's own time zone, after hydration. */
export function LocalDate({ iso, format = "short" }: LocalDateProps) {
  const hydrated = useHydrated();
  if (!hydrated) return <span className="inline-block min-w-12" />;
  const { date, hasTime } = parseLocal(iso);
  const text = format === "short-time" && hasTime ? `${formatShortDate(date)}, ${formatTime(date)}` : formatShortDate(date);
  return <time dateTime={iso}>{text}</time>;
}
