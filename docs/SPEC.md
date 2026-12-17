# Spec: Field Sales CRM v3

## Who and when
Walk-in sales reps visiting wholesale and brand stores back to back. They stand, hold the phone in one hand, and have a minute before the next store. Every screen should answer "what do I do next, and by when?"

## Core idea
Every promising store looks "interested", but each one wants the product for a different reason. The app records **why** they are interested, and that reason shapes the next action and the next meeting.

## Navigation
Bottom tab bar: **Today** · center **+** (opens Log visit) · **Businesses**.
The center + is a round button (ink fill, 1.5px rose stroke). It opens Log visit only; a business known before a visit is added from the Businesses tab (see 6).

## Screens

### 1. Today (`/`)
- Header: "Today" (large), today's date ("Monday, December 7"), avatar with initials on the right.
- Progress card: "**1** of 5 follow-ups done", percent on the right, a 6px bar (rose fill). Total = open overdue + open today + done today. No legend: the section headers show the counts.
- Search field: "Search businesses" (filters the lists below by business or contact name).
- Groups, each in a white rounded card with rows separated by hairlines:
  - **Overdue**: not done, due before today. Section title in rose.
  - **Today**: not done, due today.
  - **In 3 days**: not done, due 1 to 3 days from today.
  - **In 2 weeks**: not done, due 4 to 14 days from today.
  - **Later**: not done, due more than 14 days from today. Collapsed by default: shows the title and count only; tapping the header expands it.
  Every open follow-up with a due date is in one group. Each section title shows its count on the right. Empty groups are hidden.
- Row: priority ring (22px circle, stroke color = priority) · title = the action ("Send demo samples") · subtitle = "Business · Contact, Role" · due label on the right.
  - Due label: overdue → "Yesterday" or "3 days late" in rose; today → time if set ("11:00 AM") else "Today"; 1 to 6 days out → weekday ("Thu"); further out → short date ("Dec 21").
- Tap the ring: mark the follow-up done (optimistic UI, ring fills, row fades out after a moment, Undo toast for 4s).
- Tap the row: open Business detail.
- Empty state: "Nothing due today." with a "Log a visit" button.

### 2. Log visit (bottom sheet over the current screen; route `/log`, optional `?business=<id>`)
Sheet header: grabber, title "Log visit", subtitle with today's date and time, close button. Bottom bar: "Cancel" (secondary) + "Save visit" (primary).
Sections and fields, in order:
- **Store**
  - Brand name (required). As the rep types, show matches from Businesses in a dropdown:
    - existing match → "In your list · last visit Dec 4" + "Add visit"
    - always a last row: "Create new business “<typed text>”"
  - If opened with `?business=`, prefill and lock the business.
- **Contact**
  - Met the decision maker? Segmented: Yes / No / Unknown (single)
  - Interest level: Segmented: High / Medium / Low (single)
  - Why they're interested (multi, checkbox chips): Detail accuracy, Batch collection shoots, Custom brand model, Replace studio shoots, Style variation, Color variation, Faster turnaround, Lower cost, Launch assets
  - Objections (multi, checkbox chips): Price, AI concern, Accuracy, Timing, Needs approval
- **Follow-up**
  - Next step (single, required): Generate demo samples, Send intro email, Call / meeting, Revisit store, Nurture, Propose small batch project
    - Suggested from objections by the next step rule below: preselected when the rep hasn't picked a step yet, with a hint under the chips in the priority hint style.
  - Due (required): Segmented Today / Tomorrow / Next week, plus a date field with a calendar icon
- **Priority**
  - Four connected cells P1 / P2 / P3 / P4 with a one-line description each. One is preselected by the rule below and the rep can change it.
  - Under it: "Suggested from <reason>" (for example "decision maker + high interest").
On save, in this order:
1. Create the Business if it is new.
2. Create a Visit (date = now, type = Walk-in).
3. Create a Follow-up (action = next step, due).
4. Update the Business: priority, status ("Contacted" if it was "New lead").
Then close the sheet and show a toast: "Visit saved."

#### Priority rule (suggested, editable)
| Decision maker | High | Medium | Low |
| --- | --- | --- | --- |
| Yes | P1 | P2 | P3 |
| No / Unknown | P2 | P3 | P4 |
Descriptions: P1 "Met decision maker", P2 "Follow up", P3 "Weak", P4 "No fit".

#### Next step rule (suggested, editable)
In the field, "AI concern" was best answered by proposing a small batch project on a few of the store's own products, so they can judge the output before committing. The rule lives in `lib/next-step-rule.ts` as a small table, so more rows can be added later.
| Objection | Suggested next step |
| --- | --- |
| AI concern | Propose small batch project |
- The rep hasn't picked a step: ticking AI concern preselects "Propose small batch project", hint "Suggested from AI concern". Unticking it before picking clears the preselection.
- The rep picks another step while the suggestion shows: their choice wins, hint "Changed from Propose small batch project, suggested from AI concern".
- The rep had already picked a step before ticking AI concern: nothing changes; hint "Suggested: Propose small batch project" with an "Apply" link that picks it.

### 3. Business detail (`/business/[id]`)
- Top bar: back ("‹ Today" or "‹ Businesses"), on the right a ⋯ menu (Archive, Delete) and "Edit".
- Header, centered: monogram circle with initials (72px), name, "Business type · Product categories", one line of meta: priority dot + "P1" · interest · status.
- Quick actions, 4 equal tiles: Call (tel:), Email (mailto:), Map (Google Maps search of the address), Instagram (url). Disable a tile if the value is missing.
- **Next action** card: ring + action title + due ("Due yesterday, Dec 6" in rose when late) + angle text + buttons "Mark done" (primary) and "Reschedule" (secondary, opens a date picker).
- **Details** grouped list (label left, value right): Contact, Decision maker, Why interested, Photo method, Monthly SKUs, Demo focus.
- **Activity**: visits newest first, each with an icon by type, title ("Walk-in visit"), date, note, and objection tags in rose tint.
- Bottom: full-width "Log visit" (opens Log visit with this business locked).
- Delete asks for confirmation and cannot be undone; Archive hides the business from lists.

### 4. Edit business (bottom sheet; route `/business/[id]/edit`)
Header "Edit business" + business name. Fields: Brand name, Contact name, Role / Title (two columns), Phone, Email, Address, Instagram, Product category (multi), Business type (single), Current photo method (multi), Monthly SKU volume (single), Pain point (long text), Recommended demo focus (multi). Bottom bar: "Cancel" + "Save changes".

### 5. Businesses (`/businesses`)
Simple searchable list of all non-archived businesses: monogram, name, contact, priority tag, status. Sort by priority, then last visit. Tap → detail.
Header: "Businesses" (large) with a small "+" icon button on the right (aria-label "New business"), which opens New business.

### 6. New business (bottom sheet; route `/businesses/new`)
Stores are normally created from Log visit, because the rep meets the store first. This entry is for leads known before a visit: a referral, a call, a lead list.
- Opens over the Businesses list (intercepted route); opened directly, it shows over the list too.
- Step 1, "New business" (subtitle "From the Businesses tab"):
  - Brand name (required, trimmed). While typing, matching businesses show below the field (same matching as Log visit), each with "Open", so reps don't create duplicates. A name another business already has is refused.
  - Contact name and Role / Title (optional, side by side).
  - Product category (multi-select chips) and Business type (single-select chips).
  - Note: "Only the name is required. Saving goes straight to adding the first follow-up."
  - Footer: Cancel / "Save & add follow-up" (primary, disabled until the name is filled).
  - The business is created with status New lead. Everything else (operations, context, demo) is filled later from Edit.
- Step 2, "First follow-up" (same sheet, subtitle = the business name):
  - Action (single line, required) and Due date (date picker, required, defaults to tomorrow).
  - Footer: "Skip for now" (text button) / "Save follow-up" (primary).
  - Save: creates the follow-up (no visit), closes the sheet, opens the new business's detail, toast "Business added".
  - Skip (or closing the sheet): opens the detail, toast "Business added. No next step yet."

## States
Every screen needs loading (skeleton rows), empty, and error ("Couldn't reach the database. Try again.") states. Writes are optimistic where noted and roll back on failure with an error toast.

## Build phases
1. **Foundation**: create the Next.js app, Tailwind with tokens, DM Sans, app shell (430px column, tab bar), base components (Button, Chip single/multi, Segmented, PriorityOption, Field, TextArea, SectionLabel, PriorityRing, Monogram, InsetGroup, Sheet, Toast). Render Today from a local `seed.json` so it works without Airtable.
2. **Read from Airtable**: `lib/airtable` client, schema file, typed mappers. Today, Businesses and Business detail read real data.
3. **Log visit**: the sheet, duplicate search, priority rule, the 4-step save.
4. **Edit, mark done, reschedule, archive, delete.**
5. **Polish**: states, accessibility (labels, 44px targets, focus order), and deploy to Vercel.

## Acceptance checks
- A visit can be logged with only: brand name, next step, due. Everything else is optional.
- Typing "Ridge" shows the existing "Ridgeline Denim Works" before the create option.
- Marking a follow-up done updates Today's progress card right away.
- No Airtable token appears in the browser (check the Network tab and the built JS).
- Looks right at 390px wide and 360px wide.
