# @blue-design/shell

La coque de chaque app Blue Design : mise en page, navigation, réglages, à propos, mélangeur audio, bannières de mise à jour, journal de débogage, sécurité et export ou suppression des données. English: [README.en.md](./README.en.md).

## Ce qu'on y trouve

- Mise en page : `AppShell`, `Widget`, `Splash`, et `SettingsWindow` pour les réglages.
- Navigation : `MobileNav`, `Tabs`, `DockTabs`, `settingsIndex`.
- Mises à jour : `UpdateStrip`, `UpdatePill`, `UpdateChangelog`, `useNewVersion`.
- À propos : `About`, `Licenses`, `CreditsRoll`, `CreditsCarousel`, et les pages de marque (`BrandPage`).
- Données : `ExportAllDialog`, `DeleteAllDialog`, `buildExport` et `wipeAll`.
- Outils : `DebugLog`, `appLog`, `MixerStrips`, `useFlags` et `setFlag`.
- Connexion et sécurité : `SecurityPanel`, `SignInCard`, `GoogleSignInButton`, qui lisent l'état depuis `@blue-design/system-client`.

## Utiliser

```ts
import { AppShell, MobileNav, Splash } from '@blue-design/shell';
import '@blue-design/shell/shell.css';
```

`./nav` et `./variants` sont aussi exposés. Chaque symbole public doit être réexporté par `src/index.ts`.

## Dépendances

Le paquet dépend de `adaptive`, `commands`, `core`, `i18n`, `systems`, `system-client`, `tokens` et `ui`. React 19 est une peer dependency. `system-client` n'est pas encore buildable (voir `NOT_BUILDABLE` dans `scripts/packages-lib.mjs`).

## Versions et build

Une seule version pour tous les paquets (le `package.json` racine). Voir [docs/PACKAGES.md](../../docs/PACKAGES.md).

## Tester

`npm test -- packages/shell` lance les tests de la coque.
