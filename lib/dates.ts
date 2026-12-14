/** A local calendar day as "YYYY-MM-DD". */
export type DayKey = string;

export function dayKey(d: Date): DayKey {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Parses a day key ("YYYY-MM-DD"), a local "YYYY-MM-DD HH:mm", or an ISO timestamp from Airtable.
 * For ISO timestamps, local midnight counts as "no time set": Airtable stores date-only values that way.
 */
export function parseLocal(value: string): { date: Date; hasTime: boolean } {
  const v = value.trim();
  if (/[zZ]$|[+-]\d{2}:?\d{2}$/.test(v)) {
    const date = new Date(v);
    return { date, hasTime: date.getHours() !== 0 || date.getMinutes() !== 0 };
  }
  const [datePart, timePart] = v.split(/[ T]/);
  const [y, m, d] = datePart.split("-").map(Number);
  if (timePart) {
    const [hh, mm] = timePart.split(":").map(Number);
    return { date: new Date(y, m - 1, d, hh, mm), hasTime: true };
  }
  return { date: new Date(y, m - 1, d), hasTime: false };
}

export function dateFromKey(key: DayKey): Date {
  return parseLocal(key).date;
}

/** Whole calendar days from a to b (b - a), ignoring time and DST shifts. */
export function daysBetween(a: Date, b: Date): number {
  const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((ub - ua) / 86_400_000);
}

export function formatLongDate(d: Date): string {
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

export function formatTime(d: Date): string {
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function formatWeekday(d: Date): string {
  return d.toLocaleDateString("en-US", { weekday: "short" });
}

/** "Dec 4" */
export function formatShortDate(d: Date): string {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
