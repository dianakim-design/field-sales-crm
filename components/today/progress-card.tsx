import { cn } from "@/lib/cn";

type ProgressCardProps = {
  done: number;
  total: number;
  counts: { overdue: number; today: number; week: number };
};

export function ProgressCard({ done, total, counts }: ProgressCardProps) {
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const legend = [
    { label: `${counts.overdue} overdue`, dot: "bg-rose" },
    { label: `${counts.today} due today`, dot: "bg-ink" },
    { label: `${counts.week} this week`, dot: "bg-ink-soft" },
  ];
  return (
    <section aria-label="Follow-up progress" className="rounded-card bg-surface p-4 shadow-sm">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[15px] text-ink-medium">
          <span className="text-lg font-semibold text-ink tabular-nums">{done}</span> of{" "}
          <span className="tabular-nums">{total}</span> follow-ups done
        </p>
        <span className="text-[15px] font-semibold text-ink tabular-nums">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label="Follow-ups done"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-3 h-1.5 overflow-hidden rounded-pill bg-card"
      >
        <div
          className="h-full rounded-pill bg-rose transition-[width] duration-300 ease-brand"
          style={{ width: `${percent}%` }}
        />
      </div>
      <ul className="mt-3 flex flex-wrap items-center gap-x-1.5 text-[13px] text-ink-muted">
        {legend.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>·</span>}
            <span aria-hidden className={cn("size-1.5 rounded-full", item.dot)} />
            {item.label}
          </li>
        ))}
      </ul>
    </section>
  );
}
