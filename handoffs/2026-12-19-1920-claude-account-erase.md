# Deleting an account erases everything saved

## Asked

"Erase them too" (saved shortcuts and roadmap votes, when an account is deleted).

## Plan

- [x] One list of account tables in account-erase.ts, used by both delete routes
- [x] Dialog and privacy page say what is erased
- [x] Tests: everything of one person goes, others keep theirs, a missing table does not block

## Decisions

- Tables are looked up first: deploys do not run D1 migrations, so a missing table would otherwise block deletion.
- DELETE /me/data left older document versions behind; fixed with the same list.

## Files touched

- worker/src/lib/system/account-erase.ts (+ test), worker/src/routes/system/me-data.ts (+ test), account-delete.ts
- packages/shell/src/DeleteAccountDialog.tsx (the confirmation field had no border, so it was invisible), catalog.ts, apps/site/src/catalog.privacy.ts, CHANGELOG.md

## Changelog line

Deleting your account now also erases your saved shortcuts, your saved documents and your roadmap votes.
  fr: Supprimer votre compte efface maintenant aussi vos raccourcis enregistrés, vos documents enregistrés et vos votes sur la feuille de route.

## Retro

Duration: 15 min; Verified how: tests on a SQLite copy of the schema, page screenshot; Wasted time on: nothing; Faster next time: nothing; Perfect? yes; Follow-up: accounts deleted before this change may have left rows behind.
