import type { NEXT_STEPS } from "./airtable/schema";

type NextStep = (typeof NEXT_STEPS)[number];

// Suggested next step from the objections in a visit, like the suggested priority in
// lib/priority-rule.ts. The rep can always pick another step.
// "AI concern" was best answered in the field by a small batch project on a few of the store's own
// products, so they can judge the output before committing.
// First matching rule wins. Add more rules as rows.
const RULES: { objection: string; step: NextStep }[] = [{ objection: "AI concern", step: "Propose small batch project" }];

/** Null when no objection has a suggested step. `reason` is the objection that triggered it. */
export function suggestNextStep(objections: readonly string[]): { step: NextStep; reason: string } | null {
  const rule = RULES.find((r) => objections.includes(r.objection));
  return rule ? { step: rule.step, reason: rule.objection } : null;
}
