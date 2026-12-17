# Prompt: public sandbox demo (paste into Claude Code in field-sales-crm)

Read CLAUDE.md and docs/ first.

Add a third data mode so hiring teams can use and edit the app safely, without touching Airtable.

1. New env value `DEMO_MODE=sandbox` (keep the existing `false` = Airtable with password, and `true` = read-only).
2. In sandbox mode:
   - No password screen, no Airtable calls, no AIRTABLE_TOKEN needed. Never ship the token to this deployment.
   - Data starts from the fictional seed in `seed/*.csv` (bundle it as JSON at build time).
   - Every create, edit, mark done, reschedule, archive and delete works, and is saved only in the visitor's browser (localStorage), so each visitor has their own copy.
   - Shift seed dates so the demo always looks current: keep each follow-up's offset from the seed's "today", so there are always a few overdue, a few today and some this week.
   - A slim banner at the top: "Demo · Changes stay on this device" with a "Reset" button that restores the seed.
   - Same UI and behavior as the real app. Keep the data layer behind one interface so the screens don't know which mode they are in.
3. The app must be embeddable in an iframe from the portfolio site (allow framing from `https://*.vercel.app`; do not send X-Frame-Options: DENY). In an iframe it should still fill 390x844 nicely.
4. Run lint and build, test sandbox locally at 390px (add, edit, done, reset, reload keeps changes), then commit and give me the push command.

Deploy afterwards as a SECOND Vercel project from the same repo (for example `field-sales-crm-demo`) with only one env var: `DEMO_MODE=sandbox`. The current project stays as it is (password + real Airtable) for experiments.
