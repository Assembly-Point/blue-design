# Inspector footer: Save on the right (impl-71)
Asked: parity task inspector-sections (continuation of fe1caba, rebased on origin/main).

## Plan
- [x] rebase onto origin/main, push --force-with-lease (own branch)
- [x] proof: /design/demo/variant/inspector-docked/ at 1280 and 390, light and dark
- [x] footer Save ml-auto (wrapped Save sat at the left on 390)
- [ ] PR + ship task

## Gaps left open
- Section count and per-section ellipsis menu from the task body are not implemented.

## Retro
Verified: inspector-model vitest (8 pass), biome (one pre-existing warning in componentDemos CardGridDemo, not ours), tsc, screenshots looked at.
Faster next time: the predecessor's variant route was missing; check /design/demo/variant/<id>/ first.
