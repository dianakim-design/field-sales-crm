import type { Priority } from "@/lib/types";
import { cn } from "@/lib/cn";
import { PRIORITY_STYLES } from "./priority";

export function PriorityTag({ priority }: { priority: Priority | null }) {
  if (!priority) return null;
  const s = PRIORITY_STYLES[priority];
  return (
    <span className={cn("inline-flex rounded-pill px-2 py-0.5 text-xs font-semibold", s.soft, s.text)}>{priority}</span>
  );
}
