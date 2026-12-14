# Field Sales CRM · v3

Mobile web app for walk-in sales reps: log a visit between stores, see what's due today, share one Airtable base with the team.

## Quick start
1. **Airtable**: follow "Setting up the base" in `docs/DATA_MODEL.md`.
2. **Secrets**: copy `.env.example` to `.env.local` and fill in the token and base ID. Never commit `.env.local`.
3. **Claude Code**: in this folder run `claude`, then paste the prompt in `docs/KICKOFF_PROMPT.md`.
4. Go phase by phase (see `docs/SPEC.md` → Build phases). After each phase: `npm run dev`, open http://localhost:3000 on your phone size (390px) and check it.

## Files
- `CLAUDE.md` · project rules Claude Code reads every session
- `docs/SPEC.md` · screens, behaviors, priority rule, phases, acceptance checks
- `docs/DATA_MODEL.md` · Airtable tables, fields, options
- `docs/DESIGN.md` · type, components, feel
- `styles/tokens.css` · colors, radii, shadows
- `seed/` · fictional businesses, visits, follow-ups (CSV)
