# Backlog (seeded from handoffs/OPEN.md on 2026-12-18)

Ranked by user impact x confidence / risk. P1 first.

| #   | Item                                                                                                             | Source                   | Risk                   | Status  |
| --- | ---------------------------------------------------------------------------------------------------------------- | ------------------------ | ---------------------- | ------- |
| 1   | Favicon/meta: client `<Meta>` appends duplicate title, canonical, manifest, theme-color, icon links              | OPEN 2026-12-18 favicons | low                    | todo    |
| 2   | Dev warning "<svg> cannot be a child of <head>" and duplicate TITLE/og meta on /design/demo                      | OPEN UI QA               | low                    | todo    |
| 3   | Library strings still English-only: DataTable "{count} rows", Kanban "Move left/right", TimescaleControl "Speed" | OPEN Bleuet revamp       | low                    | todo    |
| 4   | Unused catalog keys (Demo.Docs._, Demo.Ui._, etc.) to delete                                                     | OPEN Bleuet revamp       | low                    | todo    |
| 5   | Ctrl+K recording still toggles palette (known bug)                                                               | OPEN systems             | medium                 | todo    |
| 6   | Missing i18n keys Menu.Settings.Security.* in packages/shell                                                     | OPEN systems             | low                    | todo    |
| 7   | Custom colours flash skin colours on load: FIRST_PAINT_SCRIPT should write customCss()                           | OPEN more themes         | medium                 | todo    |
| 8   | DataTable sort: decide if third click clears sort                                                                | OPEN DataTable           | design decision (Alex) | blocked |
| 9   | Automations cannot edit an existing rule                                                                         | OPEN Automations         | feature, medium        | todo    |
| 10  | Nav "More" button inside role=tablist (aria-required-children)                                                   | OPEN a11y                | low                    | todo    |
| 11  | Ci/build pill hidden on phones (footer desktop-only)                                                             | OPEN favicons/build      | design                 | todo    |
| 12  | Unguarded Update.tsx reload; unsaved-work guard has no producer                                                  | OPEN round 2             | medium                 | todo    |

## Rejected / out of scope for overnight

- Anything needing secrets or production (GITHUB_TOKEN secret, VAPID key, OAuth client id).
- Renaming public /app/* slugs (needs redirects and a human decision).
- Anything requiring a real iOS/Android device check.
