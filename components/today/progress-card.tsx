type ProgressCardProps = {
  done: number;
  total: number;
};

export function ProgressCard({ done, total }: ProgressCardProps) {
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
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
    </section>
  );
}
