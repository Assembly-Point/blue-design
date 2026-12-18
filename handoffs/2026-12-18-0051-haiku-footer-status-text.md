# Footer status text wraps on phones
## Asked
Footer status text crops to "Not respond..." at 390 px when the job pill shows. Text wraps, never crops (AGENTS 11). Task id 2026-12-18-implement-footer-status-text-must-wrap-never-crop-not-resp.

## Plan
- [x] Worktree ..\apds-footer-wrap on agent/footer-wrap, npm ci
- [x] Root cause: status text span had `truncate` (ellipsis) and outer `whitespace-nowrap` on every width
- [x] Phones wrap onto up to two lines, sm and up keep one line with truncate
- [ ] Build and proof shots (390 and 1280, light and dark, fr, pill on and off)
- [ ] Measure scrollWidth and footer overlap with --eval
- [ ] Checks, changelog, PR, ship task

## Decisions
- Wrap rather than shorten the copy: the i18n strings stay the same, and the wrap is visible to every app that uses Footer.
- Keep the 44 px pill target on phones (max-sm:min-h-11 already there).

## Files touched
- packages/ui/src/Footer.tsx

## Changelog line
Phones show the footer status in full: when the job pill is showing, the status text wraps onto a second line instead of cropping.
  fr: Sur téléphone, l’état du pied de page s’affiche en entier : quand la pastille des tâches est visible, le texte passe à une deuxième ligne au lieu d’être coupé.

## Retro
Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? yes/no; Follow-up:
