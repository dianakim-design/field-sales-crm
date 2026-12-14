# Field Sales CRM (v3)

A mobile web app for walk-in sales reps. Between two store visits, a rep logs what happened in under a minute, sees what is due today, and the whole team shares one Airtable base.

This is v3 of a portfolio case study. v1 was a local form, v2 was a shared Airtable tool. v3 is a concept redesign; this repo turns it into a working app. The Figma file is the visual source of truth: https://www.figma.com/design/fYptoIT6bF8hM64iKceAwn

## Stack
- Next.js (App Router, TypeScript) + Tailwind CSS
- Airtable is the database. Call it ONLY from server code (Route Handlers or Server Actions). Never send the token to the browser.
- Font: DM Sans via `next/font/google`.
- Deploy target: Vercel.

## Commands
- `npm run dev` · `npm run build` · `npm run lint`
- Before saying a task is done: run `npm run lint && npm run build` and fix what fails.

## Read these first
- `docs/SPEC.md` — screens, behaviors, rules, acceptance criteria, build phases
- `docs/DATA_MODEL.md` — Airtable tables and fields. Names must match exactly.
- `docs/DESIGN.md` — tokens, components, look and feel
- `styles/tokens.css` — CSS variables. Import in `app/globals.css` and map them in Tailwind.
- `seed/*.csv` — fictional data to import into Airtable

## Rules
- Mobile first. Design for a 390px-wide screen. On wider screens, center a 430px column on the page background.
- Use tokens only. No raw hex values inside components.
- Keep every Airtable table and field name in one file: `lib/airtable/schema.ts`.
- All data is fictional. Never add a real company, customer, or employer name anywhere (code, copy, seed data, commits).
- Copy: sentence case, short, no em dashes, no exclamation points, no emoji.
- Prefer small, reviewable steps. Finish one build phase from `docs/SPEC.md` before starting the next, and tell me what to check.
