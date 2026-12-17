"use client";

import { useState } from "react";
import { useDataApi } from "@/components/data/data-provider";
import { DueField } from "@/components/log/due-field";
import { Button } from "@/components/ui/button";
import { PriorityRing } from "@/components/ui/priority-ring";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import {
  dateFromKey,
  dayKey,
  daysBetween,
  formatShortDate,
  formatTime,
  formatWeekday,
  parseLocal,
  type DayKey,
} from "@/lib/dates";
import type { FollowUp, Priority } from "@/lib/types";
import { useTodayKey } from "@/lib/use-today-key";

/** "Due yesterday, Dec 6", "Due today at 11:00 AM", "Due Thu, Dec 17". */
export function dueSentence(due: string, today: Date): { text: string; late: boolean } {
  const { date, hasTime } = parseLocal(due);
  const diff = daysBetween(today, date);
  const day = formatShortDate(date);
  const at = hasTime ? ` at ${formatTime(date)}` : "";
  if (diff === -1) return { text: `Due yesterday, ${day}`, late: true };
  if (diff < 0) return { text: `Due ${day}, ${-diff} days late`, late: true };
  if (diff === 0) return { text: `Due today${at}`, late: false };
  if (diff === 1) return { text: `Due tomorrow, ${day}${at}`, late: false };
  return { text: `Due ${formatWeekday(date)}, ${day}${at}`, late: false };
}

/** Render with key={followUp.id} so local state resets when the next follow-up arrives. */
export function NextActionCard({ followUp, priority }: { followUp: FollowUp | null; priority: Priority | null }) {
  const todayKey = useTodayKey();
  const toast = useToast();
  const { setFollowUpDone } = useDataApi();
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);

  if (!followUp?.due) {
    return (
      <div className="rounded-card bg-surface px-4 py-5 text-[15px] text-ink-muted shadow-sm">No open follow-up.</div>
    );
  }

  const fu = followUp as FollowUp & { due: string };
  const due = todayKey ? dueSentence(fu.due, dateFromKey(todayKey)) : null;

  async function toggleDone(next: boolean) {
    setBusy(true);
    setDone(next);
    const result = await setFollowUpDone(fu.id, next).catch(() => null);
    setBusy(false);
    if (!result?.ok) {
      setDone(!next);
      toast({ message: result?.message ?? "Couldn't update. Try again.", tone: "error" });
    } else if (next) {
      toast({ message: `Done: ${fu.action}`, action: { label: "Undo", onAction: () => toggleDone(false) } });
    }
  }

  return (
    <div className="rounded-card bg-surface p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="pt-0.5">
          <PriorityRing
            priority={priority}
            done={done}
            onToggle={() => toggleDone(!done)}
            label={`Mark done: ${fu.action}`}
          />
        </span>
        <div className="min-w-0 flex-1">
          <p className={cn("text-base font-medium text-ink", done && "text-ink-soft line-through")}>{fu.action}</p>
          <p className={cn("mt-0.5 h-5 text-sm", due?.late && !done ? "font-medium text-rose-deep" : "text-ink-muted")}>
            {done ? "Done" : due?.text}
          </p>
          {fu.angle && <p className="mt-2 text-[15px] leading-snug text-ink-medium">{fu.angle}</p>}
        </div>
      </div>
      <div className="mt-4 flex gap-3">
        <Button size="sm" className="flex-1" disabled={busy || done} onClick={() => toggleDone(true)}>
          Mark done
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="flex-1"
          disabled={busy || done || !todayKey}
          onClick={() => setRescheduling(true)}
        >
          Reschedule
        </Button>
      </div>
      {rescheduling && todayKey && (
        <RescheduleSheet followUp={fu} todayKey={todayKey} onClose={() => setRescheduling(false)} />
      )}
    </div>
  );
}

function RescheduleSheet({
  followUp,
  todayKey,
  onClose,
}: {
  followUp: FollowUp & { due: string };
  todayKey: DayKey;
  onClose: () => void;
}) {
  const toast = useToast();
  const { rescheduleFollowUp } = useDataApi();
  const current = parseLocal(followUp.due);
  const [value, setValue] = useState<DayKey | null>(dayKey(current.date));
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!value || saving) return;
    const next = dateFromKey(value);
    // Keep the time of day if one was set.
    if (current.hasTime) next.setHours(current.date.getHours(), current.date.getMinutes());
    setSaving(true);
    const result = await rescheduleFollowUp(followUp.id, next.toISOString()).catch(() => null);
    setSaving(false);
    if (result?.ok) {
      toast({ message: `Rescheduled to ${formatWeekday(next)}, ${formatShortDate(next)}.` });
      onClose();
    } else {
      toast({ message: result?.message ?? "Couldn't update. Try again.", tone: "error" });
    }
  }

  return (
    <Sheet
      title="Reschedule"
      subtitle={followUp.action}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button className="flex-1" disabled={!value || saving} aria-busy={saving} onClick={save}>
            {saving ? "Saving" : "Save"}
          </Button>
        </>
      }
    >
      <div className="pt-1 pb-2">
        <DueField todayKey={todayKey} value={value} onChange={setValue} />
      </div>
    </Sheet>
  );
}
