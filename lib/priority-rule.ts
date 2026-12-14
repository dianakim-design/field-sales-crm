import type { DecisionMaker, Interest, Priority } from "./types";

// Suggested priority from docs/SPEC.md. The rep can change it.
//                 High  Medium  Low
// Yes             P1    P2      P3
// No / Unknown    P2    P3      P4

const TABLE: Record<"Yes" | "Other", Record<Interest, Priority>> = {
  Yes: { High: "P1", Medium: "P2", Low: "P3" },
  Other: { High: "P2", Medium: "P3", Low: "P4" },
};

const DM_TEXT: Record<DecisionMaker, string> = {
  Yes: "decision maker",
  No: "no decision maker",
  Unknown: "decision maker unknown",
};

/** Null until interest is known. A missing decision maker answer counts as Unknown. */
export function suggestPriority(
  decisionMaker: DecisionMaker | null,
  interest: Interest | null,
): { priority: Priority; reason: string } | null {
  if (!interest) return null;
  const dm = decisionMaker ?? "Unknown";
  return {
    priority: TABLE[dm === "Yes" ? "Yes" : "Other"][interest],
    reason: `${DM_TEXT[dm]} + ${interest.toLowerCase()} interest`,
  };
}
