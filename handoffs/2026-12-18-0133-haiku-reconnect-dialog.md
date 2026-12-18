# Reconnect dialog with activity and stats
## Asked
Parity task reconnect-dialog (phototech-live): server reconnect popup with spinner, retry line, last server activity, queue count, and resource bars (ref-editor.png).

## Plan
- [x] Check origin/main: no reconnect dialog existed; offline strip and useOnline only
- [x] Model: retry backoff, link states, bar clamp and threshold tone, relative time
- [x] ReconnectDialog on packages/ui Dialog, footer prop with Retry now
- [x] fr and en strings (fr first)
- [x] Demo and variant id reconnect-dialog
- [x] Model tests
- [x] Build, proof shots 1280 and 390, light and dark
- [x] CHANGELOG, PR, ship task, taskq done

## Decisions
- Lives in packages/feedback (next to OfflineStrip), reuses relativeTime from inbox.ts.
- Bars change colour by threshold token only (70 warn, 90 danger), width is the only size change.
- Primary action Retry now is in the footer, last, 44 px tall.

## Files touched
- packages/feedback/src/reconnect-model.ts (new)
- packages/feedback/src/reconnect-model.test.ts (new)
- packages/feedback/src/ReconnectDialog.tsx (new)
- packages/feedback/src/catalog.ts
- packages/feedback/src/demos/componentDemos.tsx
- packages/feedback/src/variants.ts
- packages/feedback/src/index.ts
- CHANGELOG.md

## Changelog line
Server reconnect popup: a spinner shows the next try, when the server last answered, how many changes wait to sync, and resource bars that turn amber and red at 70 and 90 %.
  fr: Fenêtre de reconnexion au serveur : un sablier indique la prochaine tentative, l’heure de la dernière réponse du serveur, le nombre de modifications en attente, et des barres de ressources qui passent à l’ambre puis au rouge à 70 et 90 %.

## Retro
Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? yes/no; Follow-up:
