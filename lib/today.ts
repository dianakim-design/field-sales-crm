import { dateFromKey, daysBetween, formatShortDate, formatTime, formatWeekday, parseLocal, type DayKey } from "./dates";
import type { BusinessSummary, FollowUp, Priority } from "./types";

export type Group = "overdue" | "today" | "in3days" | "in2weeks" | "later";

export type TodayItem = {
  id: string;
  action: string;
  businessId: string;
  businessName: string;
  subtitle: string;
  searchText: string;
  priority: Priority | null;
  /** Every follow-up with a due date has a group. */
  group: Group;
  dueLabel: string;
  /** Sort key: due timestamp. */
  dueAt: number;
  /** Done in Airtable when the data loaded. */
  done: boolean;
  /** Done in Airtable on the rep's current day. */
  doneToday: boolean;
};

/** Which group a due date falls into, by whole days from today. */
export function groupFor(due: Date, today: Date): Group {
  const diff = daysBetween(today, due);
  if (diff < 0) return "overdue";
  if (diff === 0) return "today";
  if (diff <= 3) return "in3days";
  if (diff <= 14) return "in2weeks";
  return "later";
}

export function dueLabel(due: string, today: Date): string {
  const { date, hasTime } = parseLocal(due);
  const diff = daysBetween(today, date);
  if (diff === -1) return "Yesterday";
  if (diff < 0) return `${-diff} days late`;
  if (diff === 0) return hasTime ? formatTime(date) : "Today";
  if (diff <= 6) return formatWeekday(date);
  return formatShortDate(date);
}

function subtitleFor(b: BusinessSummary | undefined) {
  if (!b) return "";
  const contact = [b.contactName, b.role].filter(Boolean).join(", ");
  return contact ? `${b.name} · ${contact}` : b.name;
}

/** Open follow-ups with a due date, plus any done today, sorted by due time. */
export function buildTodayItems(followUps: FollowUp[], businesses: BusinessSummary[], todayKey: DayKey): TodayItem[] {
  const today = dateFromKey(todayKey);
  const byId = new Map(businesses.map((b) => [b.id, b]));
  const items: TodayItem[] = [];
  for (const f of followUps) {
    const b = byId.get(f.businessId);
    if (!b || b.archived || !f.due) continue;
    const doneToday = f.done && !!f.doneAt && daysBetween(today, parseLocal(f.doneAt).date) === 0;
    if (f.done && !doneToday) continue;
    const { date } = parseLocal(f.due);
    const group = groupFor(date, today);
    items.push({
      id: f.id,
      action: f.action,
      businessId: f.businessId,
      businessName: b.name,
      subtitle: subtitleFor(b),
      searchText: `${b.name} ${b.contactName ?? ""}`.toLowerCase(),
      priority: b.priority,
      group,
      dueLabel: dueLabel(f.due, today),
      dueAt: date.getTime(),
      done: f.done,
      doneToday,
    });
  }
  return items.sort((a, b) => a.dueAt - b.dueAt);
}
