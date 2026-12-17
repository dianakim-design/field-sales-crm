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
