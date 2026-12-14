# Design

Source of truth: Figma file (see CLAUDE.md), frames "01 Today", "02 Store detail", "03 Log visit", "04 Edit store" in the "v3 Screens" section.
Tokens live in `styles/tokens.css`. Map them into Tailwind (`theme.extend.colors`, `borderRadius`, `boxShadow`) so components use classes like `bg-card text-ink rounded-chip`.

## Type (DM Sans only)
| Use | Size / weight | Notes |
| --- | --- | --- |
| Large title | 32-34 / 700 | tracking -0.02em |
| Store name | 24-26 / 600 | |
| Sheet title | 17 / 600 | |
| Row title | 16 / 500 | |
| Body | 15 / 400 | ink-medium |
| Field label | 14 / 500 | |
| Secondary | 13-14 / 400 | ink-muted |
| Section label | 12 / 500, uppercase, tracking 0.1em | ink-muted |

## Components
- **Button**: pill. Primary = ink fill, cream text, 1.5px rose stroke, shadow-md, 52px tall. Secondary = white fill, hairline stroke, ink text.
- **Chip** (single select): 10px radius, white fill, hairline, ink-medium text. Selected: card fill, 1.5px ink stroke, 600 weight. Selection is shown by weight and stroke, not by color.
- **Chip** (multi select): same, plus a 15px checkbox on the left. Checked = rose fill with a white check.
- **Segmented**: card-colored track with 3px padding; selected cell is white with a hairline and shadow-sm, text 600.
- **Priority option**: 4 connected cells in a segmented track. Selected = priority soft fill + priority stroke + priority text.
- **Field**: card fill, hairline, 10px radius, 16px text, 14px vertical padding. Focus = 1.5px ink stroke.
- **Priority ring**: 22px circle, 2px stroke in the priority color. Done = filled.
- **Monogram**: circle, card fill, ink initials, 600.
- **Inset group**: white card, 16px radius, rows with hairline dividers inset from the left.
- **Sheet**: slides up over a dimmed backdrop (`--dim`), grabber 36x5, white, top corners 14px.
- **Tab bar**: white, hairline on top, two tabs + a 52px round center button (ink fill, rose stroke, white plus).
- Icons: Lucide, stroke 1.5-1.8, round caps.

## Feel
Calm, warm, editorial. One accent color, used as a spice. Generous spacing (20px page padding, 12-16px between rows), nothing louder than it needs to be. Motion: 200ms ease for taps, 300ms for sheets, respect prefers-reduced-motion.
