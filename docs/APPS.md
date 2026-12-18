# Reference apps

All under `C:\Users\demersa\Documents\GitHub\`. Read each app's `README.md`, `AGENTS.md` and `launch.bat` first: ports below are hints, the README wins. If the port already answers, reuse the running app and do not stop it. Launch with Bash `run_in_background`, stop only what you started.

| App | Folder | Start | Port | Worth comparing |
| --- | --- | --- | --- | --- |
| Blue List | `blue-list` | `launch.bat` | 8443 (https) | lists, drag and drop, assistant, backup, automations, sync, settings |
| Phototech (photo metadata) | `vvd-photo-metadata` | `launch.bat` | 7777 | Gantt, queue, photo grid, metadata editor, filters, Auto Subs studio and node workflow editor (`src/vvd_photo/web/static/autosubs-*.js`) |
| Auto Subs corrector | `vvd-autosubs-corrector` | see README | - | subtitle editor, node system |
| Folding | `Folding` | `npm run dev` | 5173 | editor, wizard, chat |
| Hexalt | `Hexalt-1` | `launch.bat` | 8790 / 3000 | game UI, panels, mobile |
| Storage | `storage` | `launch.bat` | 8731 | inventory tables, labels, print agent |
| Chess | `Chess` | `start-chess.bat` | 5187 | board, camera, tabs |
| Autobots | `autobots` | `run.bat` | 4790 | dashboard, logs, charts |
| Assembly Point | `assembly-point` | `npm run dev` | 5273 | brand site, link previews |
| vvd-* | `vvd-calendrier`, `vvd-smart-dashboard`, `vvd-notes`, `vvd-outlook`, `vvd-press-review`, `vvd-social-planner` ... | see README | - | calendar, dashboards, planners |

Blue Design side (where gaps get fixed): `packages/ui`, `packages/data` (Gantt, Calendar, tables), `packages/shell`, `packages/systems`, `apps/site` (wiki and demo). Components catalog: `packages/*/src/catalog.ts`.

Compare on: features, interaction depth (drag, resize, zoom, keyboard, undo, multi-select), visual polish, mobile, light and dark, empty and loading and error states, speed with large data, accessibility. A gap is "high" when a user of the old app would notice the loss on day one.

Live Blue Design pages (every demo route): run `node scripts/demo-urls.mjs [filter]` inside the apds-parity folder. A new demo route needs an entry in `scripts/routes.mjs` or the build has no folder (404).

Phototech skip-onboarding recipe (scout-23, 2026-12-18): seed `--init vvd-onboarding-snooze-until=9999999999999 --init vvd-beta-disclaimer-dismissed=1 --init vvd-welcome-deck-seen=1 --init vvd_orville_voice_auto=0`, then `--wait 6000 --eval "(()=>{const c=document.querySelector(\"[data-vl='cancel']\"); if(c) c.click(); return !!c})()"` to cancel the voice-download overlay (`--click-text` misses it). Read-only: cancel only stops the app's own voice fetch.
