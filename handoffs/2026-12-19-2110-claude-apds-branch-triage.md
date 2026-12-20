# APDS branch triage (unmerged origin branches vs main)

Status: Done as triage. No branch deleted, none tagged yet (see Follow-up).

## Asked
Alex: merge every pending branch to main. Coordinator decision (2026-12-19 21:04Z): triage by content; do Dec 19 first, then eager-galileo, then the rest; no deletions; cherry-pick or re-apply unlanded work on current main; npm run check before each push; write this table into handoffs/.

## Plan
- [x] Right repo: listed work already on main (b2370b7); `npm run check` passes.
- [x] apds: check for unlanded commits per branch (`git cherry origin/main <branch>`, count of `+` commits).
- [x] Re-apply Dec 19 branches by cherry-pick: every branch conflicts with main (old bases), all aborted, main untouched.
- [x] Dec 19 branches checked one by one (2026-12-20). Result below. Nothing new needed porting.
- [ ] Tag archive/<name> for the Dec 19 branches listed below as landed or superseded (not done; needs a decision, tags are not deletions).
- [ ] Old (Dec 17 and 18) branches: not touched, per coordinator.

## Dec 19 result (2026-12-20)
| Branch | Result | Evidence |
|---|---|---|
| claude/project-thread-lvadrg | landed | its lockfile commit is on main through 88843c6 |
| claude/apds-css-budget | superseded | main has the 38000 CSS limit, higher than 37000 |
| agent/textarea-count, agent/textarea-count-2 | landed | main's Textarea.tsx has the same uncontrolled counter fix, and Textarea.test.tsx exists |
| agent/meta-dedupe-alt | superseded | main has its own headDedupe.ts wired into react.tsx; the branch test imports an API main does not export |
| claude/project-thread-4xyqop | partly landed | main already has the spinner tokens (--ap-spinner-1..5) with the same values; the effects palette token move was not ported (same values, low value) |
| claude/project-thread-aox0uz | landed | FacetBar.tsx on main has the phone fold |
| claude/project-thread-4huq1x | superseded | FileInput is on main under packages/ui/src/files, with tests; my port was dropped |
| claude/project-thread-ee2poe | superseded | main has packages/system-schemas (the schema move) |
| agent/tokens-a11y | landed | both commit subjects are on main; the files they add exist on main |
| claude/project-thread-zptzbx | landed | the README files it adds exist on main |
| agent/builder-fixes | landed | both commit subjects are on main; the files it adds exist on main |
| claude/eager-galileo-0acgfy | landed | all 9 commit subjects are on main; the files it adds exist on main (PerfToolbar.tsx, the app kit study) |

Caveat: "landed" uses commit-subject matches and added-file presence, not a line-by-line diff. A file that a branch edits (not adds) may still hold a small gap; check before deleting anything.

## Decisions
- Merged cleanly to main this session: signin-look, app-skins, ecosystem-map, and the lvadrg merge commit 88843c6. Each passed `npm run check` before push.
- Conflicts resolved on merits: `packages/tokens/src/skins.css` (kept main's assembly-point skin), `scripts/bundle-budget.json` (kept main's 38000 CSS limit, the higher value main already needed).
- Typecheck "red" on main was a stale install (new workspace package not linked). Fresh `npm ci` makes it green.

## Triage result
Counts use `git cherry`: the `+` column is the number of branch commits whose patch is not on main. 107 of 117 unmerged branches have at least one such commit. The rest (10) show no unlanded patch-ids.

Columns: branch last-commit date, unlanded commits (`+`), changed files vs merge-base, branch.

| Last commit | Unlanded commits | Files | Branch |
|---|---|---|---|
| 2026-12-19 | 1 | 1 | `claude/project-thread-lvadrg` |
| 2026-12-19 | 1 | 3 | `claude/apds-css-budget` |
| 2026-12-19 | 1 | 4 | `agent/meta-dedupe-alt` |
| 2026-12-19 | 1 | 4 | `agent/textarea-count-2` |
| 2026-12-19 | 1 | 4 | `agent/textarea-count` |
| 2026-12-19 | 1 | 4 | `claude/project-thread-4xyqop` |
| 2026-12-19 | 1 | 8 | `claude/project-thread-4huq1x` |
| 2026-12-19 | 1 | 8 | `claude/project-thread-aox0uz` |
| 2026-12-19 | 2 | 19 | `claude/project-thread-ee2poe` |
| 2026-12-19 | 2 | 30 | `agent/builder-fixes` |
| 2026-12-19 | 2 | 5 | `agent/tokens-a11y` |
| 2026-12-19 | 2 | 8 | `claude/project-thread-zptzbx` |
| 2026-12-19 | 9 | 47 | `claude/eager-galileo-0acgfy` |
| 2026-12-18 | 1 | 11 | `agent/bleuet-side-panel` |
| 2026-12-18 | 1 | 35 | `claude/brave-clarke-c75i6v` |
| 2026-12-18 | 1 | 4 | `agent/a11y-focus` |
| 2026-12-18 | 10 | 86 | `claude/nifty-hypatia-vgrhc8` |
| 2026-12-18 | 12 | 96 | `claude/sweet-volta-3otncq` |
| 2026-12-18 | 15 | 567 | `claude/friendly-archimedes-53q87k` |
| 2026-12-18 | 16 | 567 | `claude/gallant-davinci-hfxc8t` |
| 2026-12-18 | 17 | 569 | `claude/quirky-heisenberg-zymfkq` |
| 2026-12-18 | 17 | 588 | `claude/sleepy-pascal-vjgsk0` |
| 2026-12-18 | 19 | 573 | `claude/optimistic-noether-elq542` |
| 2026-12-18 | 2 | 12 | `claude/stoic-lovelace-xpt73a` |
| 2026-12-18 | 2 | 8 | `agent/splash-screen` |
| 2026-12-18 | 2 | 8 | `agent/update-strip-mobile` |
| 2026-12-18 | 2 | 90 | `claude/adoring-bohr-5k59of` |
| 2026-12-18 | 20 | 597 | `claude/project-thread-o2v5d9` |
| 2026-12-18 | 20 | 598 | `agent/keyboard-keys` |
| 2026-12-18 | 21 | 600 | `agent/graph-wheel-zoom` |
| 2026-12-18 | 22 | 601 | `claude/project-thread-08rx98` |
| 2026-12-18 | 22 | 602 | `claude/project-thread-c3ayxr` |
| 2026-12-18 | 24 | 605 | `claude/project-thread-djvyq2` |
| 2026-12-18 | 26 | 607 | `claude/graph-wheel-zoom-rebased` |
| 2026-12-18 | 32 | 635 | `claude/project-thread-s6u106` |
| 2026-12-18 | 35 | 644 | `claude/project-thread-y0rmmj` |
| 2026-12-18 | 37 | 649 | `claude/chess-template` |
| 2026-12-18 | 38 | 650 | `claude/chess-pieces` |
| 2026-12-18 | 39 | 653 | `claude/project-thread-crfbev` |
| 2026-12-18 | 4 | 163 | `agent/commit-all` |
| 2026-12-18 | 41 | 658 | `agent/licenses-sort` |
| 2026-12-18 | 41 | 659 | `claude/project-thread-yln7nx` |
| 2026-12-18 | 41 | 661 | `claude/chess-rules` |
| 2026-12-18 | 44 | 667 | `agent/licenses-phone-scroll` |
| 2026-12-18 | 45 | 798 | `claude/sweet-mendel-8acrqq` |
| 2026-12-18 | 46 | 671 | `claude/nifty-volta-ll9inw` |
| 2026-12-18 | 47 | 672 | `claude/project-thread-f15ocf` |
| 2026-12-18 | 48 | 678 | `claude/awesome-shannon-k1uvt2` |
| 2026-12-18 | 49 | 679 | `claude/project-thread-thiph5` |
| 2026-12-18 | 51 | 684 | `claude/volume-icon-casing` |
| 2026-12-18 | 51 | 692 | `claude/loving-faraday-uroglp` |
| 2026-12-18 | 52 | 684 | `claude/lucid-euler-188ons` |
| 2026-12-18 | 57 | 701 | `claude/beautiful-lovelace-af83pb` |
| 2026-12-18 | 59 | 713 | `claude/nice-planck-u8gtdg` |
| 2026-12-18 | 60 | 703 | `claude/trusting-ptolemy-h1vowq` |
| 2026-12-18 | 62 | 718 | `agent/commands-coverage` |
| 2026-12-18 | 62 | 719 | `claude/volume-export-1797564549` |
| 2026-12-18 | 63 | 720 | `claude/commands-coverage-1797565502` |
| 2026-12-18 | 64 | 725 | `agent/automations-ui` |
| 2026-12-18 | 67 | 738 | `agent/button-icons` |
| 2026-12-18 | 68 | 733 | `claude/project-thread-jrwzc2` |
| 2026-12-18 | 71 | 754 | `agent/dead-links` |
| 2026-12-18 | 72 | 758 | `agent/lint-warnings` |
| 2026-12-18 | 72 | 758 | `agent/node-style` |
| 2026-12-18 | 76 | 921 | `claude/magical-curie-seexg1` |
| 2026-12-18 | 79 | 772 | `agent/site-side-panel` |
| 2026-12-18 | 79 | 927 | `claude/trusting-ptolemy-h1vowq-2` |
| 2026-12-18 | 8 | 12 | `agent/graph-dock` |
| 2026-12-18 | 80 | 928 | `claude/funny-noether-2q972y` |
| 2026-12-18 | 86 | 943 | `claude/charming-edison-df3a29` |
| 2026-12-17 | 1 | 11 | `claude/project-thread-r57tka` |
| 2026-12-17 | 1 | 12 | `claude/biome-suppressions-1797548765` |
| 2026-12-17 | 1 | 16 | `claude/project-thread-otn0wz` |
| 2026-12-17 | 1 | 2 | `claude/soundboard-i18n` |
| 2026-12-17 | 1 | 26 | `claude/project-thread-xtl3l7` |
| 2026-12-17 | 1 | 3 | `claude/project-thread-ru2z5e` |
| 2026-12-17 | 1 | 36 | `agent/fr` |
| 2026-12-17 | 1 | 4 | `fix/landing-i18n` |
| 2026-12-17 | 1 | 7 | `agent/webcam-saved-not-found` |
| 2026-12-17 | 1 | 8 | `agent/builder-ux` |
| 2026-12-17 | 2 | 11 | `agent/fr4` |
| 2026-12-17 | 2 | 11 | `claude/project-thread-1bp4ht` |
| 2026-12-17 | 2 | 12 | `agent/builder-zoom` |
| 2026-12-17 | 2 | 14 | `agent/fr6` |
| 2026-12-17 | 2 | 16 | `agent/parity-loop` |
| 2026-12-17 | 2 | 16 | `claude/project-thread-sulvmo` |
| 2026-12-17 | 2 | 3 | `agent/assistant-icons` |
| 2026-12-17 | 2 | 3 | `claude/project-thread-k9d1a1` |
| 2026-12-17 | 2 | 4 | `agent/deploy-faster` |
| 2026-12-17 | 2 | 5 | `claude/project-thread-j05t4d` |
| 2026-12-17 | 2 | 6 | `claude/project-thread-jgvlsw` |
| 2026-12-17 | 2 | 6 | `claude/project-thread-xomypr` |
| 2026-12-17 | 2 | 7 | `agent/gantt-zoom-levels` |
| 2026-12-17 | 2 | 7 | `agent/photo-grid-selection` |
| 2026-12-17 | 3 | 3 | `claude/project-thread-27egmu` |
| 2026-12-17 | 3 | 4 | `agent/fr5` |
| 2026-12-17 | 3 | 5 | `agent/fix-main-hex` |
| 2026-12-17 | 3 | 6 | `agent/node-graph-multi-select` |
| 2026-12-17 | 3 | 8 | `claude/project-thread-1mrpd8` |
| 2026-12-17 | 3 | 8 | `claude/project-thread-srf63s` |
| 2026-12-17 | 31 | 628 | `claude/project-thread-1q334k` |
| 2026-12-17 | 33 | 636 | `agent/grid-result-phone` |
| 2026-12-17 | 39 | 653 | `agent/occupancy` |
| 2026-12-17 | 4 | 9 | `agent/queue-view` |
| 2026-12-17 | 43 | 663 | `agent/watchedfolder` |
| 2026-12-17 | 6 | 68 | `agent/parity-snap-5` |
| 2026-12-17 | 63 | 721 | `agent/size-jumps` |

## Retro
Duration: about 2 h of background merging. Verified how: `npm run check` on each pushed main; `git cherry` for landed state. Wasted time on: a bulk merge loop that conflicted on almost every old branch (their bases are 60 to 139 commits behind main). Faster next time: triage by `git cherry` first, then only hand-port branches with a small `+` count. Perfect? no.

## Follow-up
- Decide with Alex (or coordinator) whether the 107 old branches are closed as superseded, which needs their content checked against main by hand, or hand-ported. Not deleting anything is the standing decision.
- Dec 19 hand-port order: lvadrg (1 commit), apds-css-budget, textarea-count and textarea-count-2, meta-dedupe-alt, 4xyqop, aox0uz, 4huq1x, ee2poe, tokens-a11y, zptzbx, builder-fixes, eager-galileo.
