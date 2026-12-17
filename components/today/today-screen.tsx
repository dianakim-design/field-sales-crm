"use client";

import { ChevronDown, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { InsetGroup, InsetRow } from "@/components/ui/inset-group";
import { PriorityRing } from "@/components/ui/priority-ring";
import { SectionLabel } from "@/components/ui/section-label";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { dateFromKey, formatLongDate } from "@/lib/dates";
import { rep } from "@/lib/rep";
import { buildTodayItems, type Group, type TodayItem } from "@/lib/today";
import type { BusinessSummary, FollowUp } from "@/lib/types";
import { useDataApi } from "@/components/data/data-provider";
import { useTodayKey } from "@/lib/use-today-key";
import { RefreshError } from "@/components/ui/refresh-error";
import { ProgressCard } from "./progress-card";

/**
 * Local changes on top of the loaded data, so taps show at once.
 * "done": ring filled, row fading. "gone": done and hidden. "open": reopened.
 */
type Override = "done" | "gone" | "open";

/** By whole days from today. Later starts collapsed: label and count only. */
const GROUPS: { id: Group; title: string; collapsible?: boolean }[] = [
  { id: "overdue", title: "Overdue" },
  { id: "today", title: "Today" },
  { id: "in3days", title: "In 3 days" },
  { id: "in2weeks", title: "In 2 weeks" },
  { id: "later", title: "Later", collapsible: true },
];

const FADE_MS = 800;

type TodayScreenProps = {
  /** Null while the data loads. */
  data: { followUps: FollowUp[]; businesses: BusinessSummary[] } | null;
  /** The database couldn't be reached. Shows an error with Try again under the header. */
  failed?: boolean;
};

const EMPTY: FollowUp[] = [];

export function TodayScreen({ data, failed = false }: TodayScreenProps) {
  const followUps = data?.followUps ?? EMPTY;
  const businesses = data?.businesses;
  const todayKey = useTodayKey();
  const toast = useToast();
  const { setFollowUpDone } = useDataApi();
  const [query, setQuery] = useState("");
  const [laterOpen, setLaterOpen] = useState(false);
  const [overrides, setOverrides] = useState<Record<string, Override>>({});
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  // When fresh data arrives, drop overrides it already agrees with. A fading row keeps its override.
  const [seenData, setSeenData] = useState(data);
  if (data !== seenData) {
    setSeenData(data);
    if (data) {
      const serverDone = new Map(data.followUps.map((f) => [f.id, f.done]));
      setOverrides((o) => {
        const next: Record<string, Override> = {};
        for (const [id, v] of Object.entries(o)) {
          const done = serverDone.get(id);
          const agrees = (v === "gone" && done === true) || (v === "open" && done === false);
          if (!agrees) next[id] = v;
        }
        return next;
      });
    }
  }

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach(clearTimeout);
  }, []);

  const items = useMemo(
    () => (todayKey && businesses ? buildTodayItems(followUps, businesses, todayKey) : []),
    [followUps, businesses, todayKey],
  );

  const isDone = (i: TodayItem) => (overrides[i.id] ? overrides[i.id] !== "open" : i.done);
  const isOpen = (i: TodayItem) => !isDone(i);
  const open = (g: Group) => items.filter((i) => i.group === g && isOpen(i)).length;
  const counts = Object.fromEntries(GROUPS.map(({ id }) => [id, open(id)])) as Record<Group, number>;
  const doneCount = items.filter(
    (i) => isDone(i) && (overrides[i.id] === "done" || overrides[i.id] === "gone" || i.doneToday),
  ).length;
  const total = counts.overdue + counts.today + doneCount;

  const q = query.trim().toLowerCase();
  const visible = items.filter(
    (i) => (isOpen(i) || overrides[i.id] === "done") && (!q || i.searchText.includes(q)),
  );
  const nothingDue = counts.overdue === 0 && counts.today === 0;

  function setOverride(id: string, value: Override | undefined) {
    setOverrides((o) => {
      const next = { ...o };
      if (value) next[id] = value;
      else delete next[id];
      return next;
    });
  }

  function clearTimer(id: string) {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
  }

  async function reopen(item: TodayItem) {
    const before = overrides[item.id];
    clearTimer(item.id);
    setOverride(item.id, "open");
    const result = await setFollowUpDone(item.id, false).catch(() => null);
    if (!result?.ok) {
      setOverride(item.id, before === "done" ? "gone" : before);
      toast({ message: result?.message ?? "Couldn't update. Try again.", tone: "error" });
    }
  }

  async function markDone(item: TodayItem) {
    if (isDone(item)) return reopen(item);
    const before = overrides[item.id];
    setOverride(item.id, "done");
    timers.current.set(
      item.id,
      setTimeout(() => setOverrides((o) => (o[item.id] === "done" ? { ...o, [item.id]: "gone" } : o)), FADE_MS),
    );
    toast({ message: `Done: ${item.action}`, action: { label: "Undo", onAction: () => reopen(item) } });
    const result = await setFollowUpDone(item.id, true).catch(() => null);
    if (!result?.ok) {
      clearTimer(item.id);
      setOverride(item.id, before);
      toast({ message: result?.message ?? "Couldn't update. Try again.", tone: "error" });
    }
  }

  return (
    <div className="px-5 pt-[calc(20px+var(--safe-top))]">
      <header className="flex items-start justify-between gap-4 pt-4 pb-5">
        <div>
          <h1 className="text-[34px] leading-tight font-bold tracking-[-0.02em] text-ink">Today</h1>
          <p className="mt-0.5 h-5 text-[15px] text-ink-muted">
            {todayKey ? formatLongDate(dateFromKey(todayKey)) : ""}
          </p>
        </div>
        <span
          aria-label={rep.name}
          role="img"
          className="mt-2 flex size-10 items-center justify-center rounded-full bg-card text-sm font-semibold text-ink"
        >
          {rep.initials}
        </span>
      </header>

      {failed ? (
        <RefreshError />
      ) : todayKey === null || data === null ? (
        <TodaySkeleton />
      ) : (
        <>
          <ProgressCard done={doneCount} total={total} />

          <Field
            label="Search businesses"
            hideLabel
            type="search"
            placeholder="Search businesses"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            icon={<Search size={18} strokeWidth={1.8} />}
            iconSide="left"
            autoComplete="off"
            className="mt-4"
          />

          {nothingDue && !q && (
            <div className="mt-6 rounded-card bg-surface px-5 py-8 text-center shadow-sm">
              <p className="text-base font-medium text-ink">Nothing due today.</p>
              <Link href="/log" className={buttonClasses("primary", "mt-5")}>
                Log a visit
              </Link>
            </div>
          )}

          {GROUPS.map(({ id, title, collapsible }) => {
            const rows = visible.filter((i) => i.group === id);
            if (rows.length === 0) return null;
            const expanded = !collapsible || laterOpen;
            return (
              <section key={id} aria-labelledby={`group-${id}`} className="mt-6">
                {collapsible ? (
                  <h2>
                    <button
                      type="button"
                      id={`group-${id}`}
                      aria-expanded={expanded}
                      aria-controls={`group-${id}-rows`}
                      onClick={() => setLaterOpen((v) => !v)}
                      className="-mx-1 flex min-h-11 w-[calc(100%+8px)] items-center justify-between rounded-chip px-2 text-xs font-medium tracking-[0.1em] text-ink-muted uppercase focus-visible:outline-2 focus-visible:outline-ink"
                    >
                      <span className="flex items-center gap-1.5">
                        {title}
                        <ChevronDown
                          size={14}
                          strokeWidth={2}
                          aria-hidden
                          className={cn("transition-transform duration-200 ease-brand", expanded && "rotate-180")}
                        />
                      </span>
                      <span className="tabular-nums">{counts[id]}</span>
                    </button>
                  </h2>
                ) : (
                  <SectionLabel tone={id === "overdue" ? "rose" : "muted"} trailing={counts[id]}>
                    <span id={`group-${id}`}>{title}</span>
                  </SectionLabel>
                )}
                <div id={`group-${id}-rows`} hidden={!expanded}>
                  <InsetGroup>
                    {rows.map((item) => (
                      <FollowUpRow
                        key={item.id}
                        item={item}
                        done={overrides[item.id] === "done"}
                        onToggle={() => markDone(item)}
                      />
                    ))}
                  </InsetGroup>
                </div>
              </section>
            );
          })}

          {q && visible.length === 0 && (
            <p className="mt-8 text-center text-[15px] text-ink-muted">No follow-ups match “{query.trim()}”.</p>
          )}
        </>
      )}
    </div>
  );
}

function FollowUpRow({ item, done, onToggle }: { item: TodayItem; done: boolean; onToggle: () => void }) {
  const late = item.group === "overdue";
  return (
    <InsetRow
      className={cn(
        "transition-opacity duration-300 ease-brand",
        done && "opacity-0 delay-[450ms]",
      )}
      leading={
        <PriorityRing
          priority={item.priority}
          done={done}
          onToggle={onToggle}
          label={`Mark done: ${item.action}, ${item.businessName}`}
        />
      }
    >
      <Link
        href={`/business/${item.businessId}`}
        className="-my-3.5 flex min-w-0 flex-1 items-center gap-3 self-stretch py-3.5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink"
      >
        <span className="min-w-0 flex-1">
          <span className={cn("block truncate text-base font-medium text-ink", done && "text-ink-soft line-through")}>
            {item.action}
          </span>
          <span className="mt-0.5 block truncate text-[13px] text-ink-muted">{item.subtitle}</span>
        </span>
        <span className={cn("shrink-0 text-[13px] tabular-nums", late ? "font-medium text-rose-deep" : "text-ink-muted")}>
          {item.dueLabel}
        </span>
      </Link>
    </InsetRow>
  );
}

function TodaySkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading follow-ups" className="animate-pulse">
      <div className="h-[104px] rounded-card bg-surface shadow-sm" />
      <div className="mt-4 h-[50px] rounded-chip bg-card" />
      <div className="mt-6 mb-2 h-3 w-20 rounded-pill bg-card" />
      <InsetGroup>
        {[0, 1, 2].map((i) => (
          <InsetRow key={i} leading={<span className="block size-[22px] rounded-full bg-card" />}>
            <span className="flex-1 space-y-2 py-0.5">
              <span className="block h-3.5 w-2/3 rounded-pill bg-card" />
              <span className="block h-3 w-1/2 rounded-pill bg-card" />
            </span>
          </InsetRow>
        ))}
      </InsetGroup>
    </div>
  );
}
