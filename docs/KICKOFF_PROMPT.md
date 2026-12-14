# First prompt for Claude Code

Open a terminal in this folder, run `claude`, and paste the block below.

---

Read CLAUDE.md and everything in docs/ before writing code.

We're building v3 of a field sales CRM as a mobile web app with Next.js (App Router, TypeScript), Tailwind, and Airtable. Start with **Phase 1: Foundation** from docs/SPEC.md only:

1. Create the Next.js app in this folder (keep the existing docs/, styles/, seed/, CLAUDE.md, .env.example, .gitignore).
2. Set up Tailwind with the tokens in styles/tokens.css and DM Sans via next/font.
3. Build the app shell (430px centered column, tab bar with the center + button) and the base components listed in Phase 1, matching docs/DESIGN.md.
4. Build the Today screen from a local seed.json made from seed/*.csv, with the progress card, search, and the Overdue / Today / This week groups. Due labels should be computed from today's real date.

Don't connect Airtable yet. When you're done, run lint and build, then tell me what to open and what to check. Ask me before adding any dependency beyond Next.js, Tailwind, and lucide-react.
