import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type SectionLabelProps = {
  children: ReactNode;
  /** Shown on the right, for example a count. */
  trailing?: ReactNode;
  tone?: "muted" | "rose";
  as?: "h2" | "h3" | "p";
  className?: string;
};

export function SectionLabel({ children, trailing, tone = "muted", as: Tag = "h2", className }: SectionLabelProps) {
  const color = tone === "rose" ? "text-rose-deep" : "text-ink-muted";
  return (
    <div className={cn("flex items-baseline justify-between px-1 pb-2", className)}>
      <Tag className={cn("text-xs font-medium tracking-[0.1em] uppercase", color)}>{children}</Tag>
      {trailing !== undefined && <span className={cn("text-xs font-medium tabular-nums", color)}>{trailing}</span>}
    </div>
  );
}
