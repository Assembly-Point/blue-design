# Builder text unreadable in light mode

## Asked
Found while testing live build 8cbd806 for the PR queue: near-white text on light surfaces in the builder.

## Plan
- [x] Reproduce on a production build
- [x] Set the mode on the html element, drop the fixed dark text colours
- [x] Stop chrome styles from reaching into the template miniatures
- [x] Check light and dark systems, both themes, phone and desktop

## Decisions
- The build lowers light-dark() to variables set on :root, so data-mode on .ab-app never changed the colours. Dev does not lower it, which hid the bug. App.tsx now sets data-mode on html.
- The builder therefore starts dark on every system (the project default), and its button switches everything.

## Files touched
apps/builder: index.html, src/App.tsx, src/styles.css, e2e/smoke.spec.ts. CHANGELOG.md.

## Retro
- Verified how: contrast measured on the built app in 8 combinations, screenshots, e2e, unit tests.
- Faster next time: check theme bugs on a build, not on the dev server.
- Perfect? no: in the Chess miniature, the pawn on the highlighted square is still hard to see (1.16:1 dark, 2.54:1 light).
