# Apps on Blue Design: showcase, print, planner, porting kit, builder fixes

## Asked

Use the builder and find issues; study Folding, Storage, Blue List and Hexalt plus recent chats; make Blue Design able to
host those apps so they look and behave the same; clone parts of them with mock data; make the home page a showcase.

## Plan

- [ ] Builder: selection drift, clipped page, unnamed components, template popup overflow, phone layout, export styles
- [ ] packages/print: paper sizes, imposition, guides, scale check, preview (from Hexalt)
- [ ] Day planner and priority triangle (from Blue List)
- [ ] Fold timeline and verdict list (from Folding)
- [ ] Skins: folding, storage, bluelist, hexalt
- [ ] /apps/* pages: four apps with made-up data
- [ ] Porting kit: create-app, port-check, docs/PORTING.md
- [ ] Home page opens on the apps

## Decisions

- Chats (2,690 prompts, 20 projects) show the same setup asks in 10 to 14 projects, and no generator existed: hence create-app.
- Several sessions share this mission: github-ad owns the migration matrix and Select, RadioGroup, Tooltip, Popover.

## Files touched

- see the pull request

## Changelog line

## Retro
