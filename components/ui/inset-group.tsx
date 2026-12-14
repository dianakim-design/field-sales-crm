import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** White card with rows separated by hairlines inset from the left. */
export function InsetGroup({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-card bg-surface shadow-sm",
        "[&>*+*>[data-inset-content]]:border-t [&>*+*>[data-inset-content]]:border-line",
        className,
      )}
    >
      {children}
    </div>
  );
}

type InsetRowProps = {
  children: ReactNode;
  /** Content left of the hairline, for example a ring or icon. */
  leading?: ReactNode;
  className?: string;
};

export function InsetRow({ children, leading, className }: InsetRowProps) {
  return (
    <div className={cn("flex items-stretch gap-3 pl-4", className)}>
      {leading && <div className="flex shrink-0 items-center py-3.5">{leading}</div>}
      <div data-inset-content className="flex min-w-0 flex-1 items-center gap-3 py-3.5 pr-4">
        {children}
      </div>
    </div>
  );
}
