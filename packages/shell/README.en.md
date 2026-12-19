# @blue-design/shell

The shell of every Blue Design app: layout, navigation, Settings, About, the audio mixer, update banners, the debug log, the security panel and the export or delete of data. Français : [README.md](./README.md).

## What is in it

- Layout: `AppShell`, `Widget`, `Splash`, and `SettingsWindow` for Settings.
- Navigation: `MobileNav`, `Tabs`, `DockTabs`, `settingsIndex`.
- Updates: `UpdateStrip`, `UpdatePill`, `UpdateChangelog`, `useNewVersion`.
- About: `About`, `Licenses`, `CreditsRoll`, `CreditsCarousel`, and the brand pages (`BrandPage`).
- Data: `ExportAllDialog`, `DeleteAllDialog`, `buildExport` and `wipeAll`.
- Tools: `DebugLog`, `appLog`, `MixerStrips`, `useFlags` and `setFlag`.
- Sign-in and security: `SecurityPanel`, `SignInCard`, `GoogleSignInButton`, which read state through `@blue-design/system-client`.

## Use it

```ts
import { AppShell, MobileNav, Splash } from '@blue-design/shell';
import '@blue-design/shell/shell.css';
```

`./nav` and `./variants` are exposed too. Every public symbol must be re-exported from `src/index.ts`.

## Dependencies

The package depends on `adaptive`, `commands`, `core`, `i18n`, `systems`, `system-client`, `tokens` and `ui`. React 19 is a peer dependency. `system-client` cannot be built yet (see `NOT_BUILDABLE` in `scripts/packages-lib.mjs`).

## Versions and build

One version for all packages (the root `package.json`). See [docs/PACKAGES.md](../../docs/PACKAGES.md).

## Test

`npm test -- packages/shell` runs the shell tests.
