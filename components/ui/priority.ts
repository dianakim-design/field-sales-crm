import type { Priority } from "@/lib/types";

export const PRIORITIES: readonly Priority[] = ["P1", "P2", "P3", "P4"];

export const PRIORITY_DESCRIPTIONS: Record<Priority, string> = {
  P1: "Met decision maker",
  P2: "Follow up",
  P3: "Weak",
  P4: "No fit",
};

// Full class strings so Tailwind can see them.
export const PRIORITY_STYLES: Record<Priority, { stroke: string; fill: string; soft: string; text: string }> = {
  P1: { stroke: "border-p1", fill: "bg-p1", soft: "bg-p1-soft", text: "text-p1" },
  P2: { stroke: "border-p2", fill: "bg-p2", soft: "bg-p2-soft", text: "text-p2" },
  P3: { stroke: "border-p3", fill: "bg-p3", soft: "bg-p3-soft", text: "text-p3" },
  P4: { stroke: "border-p4", fill: "bg-p4", soft: "bg-p4-soft", text: "text-p4" },
};
