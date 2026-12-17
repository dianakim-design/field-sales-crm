# Update: Today groups + New business

Two changes. Read CLAUDE.md, docs/SPEC.md and docs/DATA_MODEL.md first, and follow the existing
patterns (server actions in app/actions, sandbox store in lib/sandbox, UI kit in components/ui).
Both must work in all three modes: DEMO_MODE=false (Airtable), true (read-only: block writes with the
existing write guard), and sandbox (localStorage). Do the two parts as two separate commits.

## Part 1 — Today screen groups

Replace the three groups (Overdue / Today / This week) with five, by days from today (`daysBetween`):

| Group id   | Title       | Rule                  | Default |
|------------|-------------|-----------------------|---------|
| overdue    | Overdue     | diff < 0              | open, rose label |
| today      | Today       | diff === 0            | open |
| in3days    | In 3 days   | 1 <= diff <= 3        | open |
| in2weeks   | In 2 weeks  | 4 <= diff <= 14       | open |
| later      | Later       | diff > 14             | collapsed: shows the label and count only; tapping the header expands it |

- lib/today.ts: update `Group`, `groupFor`, and the comments ("more than 7 days" logic goes away;
  every open follow-up with a due date now has a group).
- components/today/today-screen.tsx: new GROUPS list, counts for every group, collapsible Later
  (button header, `aria-expanded`, chevron; collapsed by default, state kept in component state).
- Progress card: remove the legend row (the section headers already show counts). Keep the
  "X of Y follow-ups done" line and the bar. `total` = open overdue + open today + done today (unchanged).
- Keep the search field.
- Due labels: unchanged (Yesterday / N days late / time / Today / weekday). For dates more than
  6 days out, show a short date like "Dec 21" instead of a weekday.
- Update docs/SPEC.md (Today section) to match.

Check: seed data in sandbox mode shows all five groups; completing a row still fades out with Undo;
Later expands and collapses; no layout shift at 360px width.

## Part 2 — New business (from the Businesses tab)

Why: stores are normally created from Log visit (you meet the store first). This entry covers leads
known before a visit (a referral, a call, a lead list). The center + stays Log visit only.

Entry point
- Businesses screen header: a small "+" icon button on the right, aria-label "New business".
  Opens a sheet at /businesses/new (use the same intercepting-route modal pattern as (.)log and
  (.)business, with a full-page fallback).

Sheet, step 1 — "New business" (subtitle: "From the Businesses tab")
- Brand name (required). While typing, show matching existing businesses (same matching as Log
  visit) with "Open" so reps don't create duplicates.
- Contact name, Role / Title (optional, two fields side by side).
- Product category (multi-select chips, existing options), Business type (single-select chips).
- Note under the fields: "Only the name is required. Saving goes straight to adding the first follow-up."
- Footer: Cancel / "Save & add follow-up" (primary, disabled until name is filled).
- Everything else (operations, context, demo) is filled later from Edit.

Sheet, step 2 — "First follow-up" (same sheet, after the business is created)
- Action (single line, required), Due date (date picker, required, defaults to tomorrow).
- Footer: "Skip for now" (text button) / "Save follow-up" (primary).
- On save: create the follow-up, close the sheet, open the new business detail, toast "Business added".
- On skip: close, open the business detail, toast "Business added. No next step yet."

Data
- New server actions: `createBusiness(input)` → `{ ok, id }` and `createFollowUp({ businessId, action, due })`
  in app/actions (Airtable writes server-side only; no new env vars). Mirror both in lib/sandbox/store.ts.
- No new Airtable fields needed.
- Validate with lib/validate.ts patterns; trim the name; reject an empty name server-side too.

Docs
- docs/SPEC.md: add the New business flow; note the center + is Log visit only.

Check: create a business with only a name in sandbox mode, add a follow-up, see it on Today in the
right group; Skip path works; read-only demo shows the friendly write-blocked message; typing an
existing name shows the match.

## Part 3 — Suggested next step from objections

Why: in the field, "AI concern" was best answered by proposing a small batch project on a few of the
store's own products, so they could judge the output before committing. The log should nudge that
play the same way it already suggests priority (see lib/priority-rule.ts).

- Add "Propose small batch project" to NEXT_STEPS in lib/airtable/schema.ts (and to the Airtable
  "Action" usage notes in docs/DATA_MODEL.md; Action is single line text, so no schema change).
- New lib/next-step-rule.ts: `suggestNextStep(objections)` returns
  `{ step: "Propose small batch project", reason: "AI concern" }` when objections include
  "AI concern", otherwise null. Keep it a small table so more rules can be added later.
- Log visit sheet, Follow-up section: when a suggestion exists and the rep hasn't picked a next
  step yet, preselect it and show a hint under the chips, same style as the priority hint:
  "Suggested from AI concern". If the rep picks another step, their choice wins and the hint reads
  "Changed from Propose small batch project, suggested from AI concern". If AI concern is
  unchecked before the rep picks, clear the preselection.
- Do not change anything when the rep already picked a step before ticking AI concern; just show
  the hint "Suggested: Propose small batch project" with a tap-to-apply link.
- Sandbox seed: no change needed.
- Update docs/SPEC.md (Log visit → Follow-up) with the rule.

Check: tick AI concern on a new log → next step preselects with the hint; pick another step → hint
changes; untick AI concern → preselection clears; works in sandbox and Airtable modes.
