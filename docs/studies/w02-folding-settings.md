# W02: Folding settings window (read-only study)

Source: `C:\Users\demersa\Documents\GitHub\Folding\v6\src\ui\` (read excerpts only). Nothing modified.

## 1) Inventory

| Feature | File | Key names |
|---|---|---|
| Settings dialog shell, section list | `settingsdlg.ts`, `settingsdlg-types.ts` | `SECTIONS` (appearance, view3d, laser, export, shortcuts, debug, data, experimental, about), `SettingsDialog`, `SectionId` |
| Section tabs keyboard model | `settingsdlg-tabs.ts` | `wireSectionTabs`, `trapDialogKeys`; `.stabs`, `[role=tab]`, `#s-tab-<section>` |
| Appearance section | `settingsdlg-look.ts` | `appearanceHtml()`: language, skin, theme, units, UI size |
| Skin picker | `settingsdlg-look.ts` | `skinPicker()`, `previewTheme()`; `.skingrid`, `.skinchip[data-skin][data-theme]` |
| Skin data and palettes | `settings.ts`, `css/skins.css` | `SKINS`, `SkinChoice`, `applyAppearance()` sets `<html data-skin>`; `:root[data-skin='win98']`, `.skinchip[data-skin='default'][data-theme='light']` |
| Theme (auto/light/dark) | `settingsdlg-look.ts`, `settings.ts` | `theme`; `auto` reads `matchMedia('(prefers-color-scheme: light)')` |
| Units mm/in | `settingsdlg-look.ts`, `settings.ts` | `units: LengthUnit`, `formatLength()`, `formatSizeBothUnits()` |
| UI scale | `settings.ts`, `settingsdlg-look.ts` | `uiScalePercent`, `UI_SCALE_STEPS = [90, 100, 115, 130]`; sets `root.style.zoom` and `--ui-zoom` |
| 3D view section | `settingsdlg-look.ts` | `view3dHtml()`: `projection` (persp/iso), `shadowQuality` (off/low/high), texture cap via `TEXTURE_CAP_STEPS` |
| Experimental switches | `settingsdlg-look.ts` | `experimentalHtml()`, toggle `showcaseTwilights` |
| Generic controls | `settingsdlg-wire.ts` | `wirePanel()`: `[data-set]` segmented/choice buttons, `[data-toggle]` switches; `selectorFor()` restores focus after redraw |
| Settings store | `settings.ts` | `AppSettings`, `DEFAULT_SETTINGS`, `getSettings()`, `updateSettings()`, saved to localStorage, validated per key |
| Rebindable shortcuts UI | `shortcutspanel.ts` | `shortcutsHtml()`, `wireShortcuts()`; `data-key-edit`, `data-key-reset`, `#s-keys-reset`, capture-phase `keydown` |
| Shortcut registry | `shortcuts.ts` | `ShortcutActionId`, `SHORTCUT_DEFINITIONS`, `FIXED_SHORTCUTS`, `findConflict`, `getShortcutOverrides`, `setShortcutOverrides`, `withBinding`, `withoutOverride` |

Not found: a dedicated light/dark token file. Theme is applied through `data-theme` and skin CSS.

## 2) How the best ones work

- **Skin picker (`skinPicker`)**: each skin is a button with a miniature preview drawn from the real skin CSS (`.skinchip[data-skin]`). The preview theme follows the current theme choice, so users see the skin in the palette they will get. Good because it previews the actual output, not a label.
- **Rebindable shortcuts (`wireShortcuts`, `shortcuts.ts`)**: one registry of action ids with default bindings. Press a key to capture (capture-phase listener runs before other handlers). Esc cancels. A key already used is moved from its old action, and the status line says so (`shortcuts.conflictFreed`). Overrides are stored as `{actionId: [bindings]}`; reset per row and reset all.
- **Settings store (`settings.ts`)**: one object, saved to localStorage, applied live through `applyAppearance()`. Each key has a parser (for example `units` accepts only `mm`/`in`, `skin` only known ids), so bad stored values fall back to defaults.
- **Keyboard tab model (`settingsdlg-tabs.ts`)**: arrow keys, Home and End move between sections and move focus to the new tab. Tab focus is trapped inside the open dialog.

What makes them good: the controls write through one generic path (`data-set`), so adding a row needs only markup and a key. Preview matches output. Conflicts are resolved visibly.

## 3) Flaws and what to avoid

- `shortcuts.ts` line 5 is a long line (about 180 chars) that breaks the file's comment wrapping. Cosmetic.
- `settingsdlg-look.ts` hardcodes the icon names `'Edit'`, `'Persp'`, `'Paper'`, `'sun'`, `'frame'` inline. Icon mapping is not a shared constant.
- `skinPicker` builds HTML by string concatenation with `t(...)` and `id` values. Safe only because ids come from `SKINS`. Do not repeat with user input.
- `wirePanel` re-renders the whole panel on every click (`dialog.renderPanel(...)`). Fine for this size, but it rebuilds focus targets, which is why `selectorFor` exists.
- Win98 skin sets `--sk-btn-radius: 0` and bevel shadows as tokens. Visual identity is a set of CSS custom properties, which is good, but a skin must redefine many tokens (`--bg`, `--t`, `--acc`, `--b`, `--font`, bevels). Missing tokens fall back silently.
- Skin ids are kept for saved settings (comment at `settings.ts` line 96). Renaming a skin requires a migration.

## 4) Design tokens seen

- Default dark: `--bg #0d1117`, `--b #30363d`, `--acc #2f81f7`, radius `--sk-btn-radius: 6px`, `--sk-dlg-radius: 10px`.
- Default light: `--bg #eef1f5`, `--b #cfd7df`, `--acc #0969da`.
- Win98: `--bg #c0c0c0`, `--sk-desktop #008080`, `--sk-field #ffffff`, `--acc #000080`, `--good #006400`, `--warn #805000`, `--bad #b00000`, `--sel-bg #b8b8e8`, `--font Tahoma, 'MS Sans Serif', Geneva, sans-serif`, radii `0`, header gradient `#000080 to #0b6bb5`, bevel `#ffffff #404040 #404040 #ffffff`.
- Scale: `--ui-zoom` set from `uiScalePercent / 100`.
- Font and spacing for the settings dialog itself were not located (`css/settings.css` path is wrong for this repo; not checked further).

## 5) Port to React

- `SettingsDialog` (props: `open`, `section`, `onSection`, `onClose`); `SectionTabs` (`sections`, `active`, `onSelect`, arrow/Home/End handling).
- `Row` (props: `icon`, `label`, `children`, `stack?`). `SegmentedControl<T>` (props: `name`, `options: {value,label}[]`, `value`, `onChange`).
- `Switch` (props: `checked`, `onChange`, `label`).
- `SkinPicker` (props: `skins`, `value`, `previewTheme`, `onChange`). Each chip sets `data-skin` and `data-theme` on its own element, not on `<html>`.
- `ShortcutsPanel` (props: `definitions`, `overrides`, `onChange`). Child `ShortcutRow` holds `capturing` state. Capture listener in `useEffect`, in capture phase, removed on unmount.
- State: `AppSettings` in a Zustand store (`theme`, `skin`, `units`, `uiScalePercent`, `projection`, `shadowQuality`, `language`), persisted to localStorage with per-key validators. `applyAppearance` as an effect that sets `data-skin`, `data-theme`, `--ui-zoom`.
- Shortcut overrides: a Zustand slice `shortcutOverrides: Record<ActionId, string[]>` plus pure `findConflict`, `withBinding`, `withoutOverride` functions (already pure in `shortcuts.ts`, port as-is).
- `usePrefersLight()` hook wrapping `matchMedia('(prefers-color-scheme: light)')` for `auto` theme.

## 6) Variants worth offering

1. **Skin chips as miniature windows** (current): live mini-preview per skin.
2. **Skin list with names only**: simpler, no preview cost.
3. **Shortcut capture with conflict dialog** instead of silent move: asks before taking a key.
4. **Single-column settings (no tab rail)**: all sections stacked with anchors, search box on top.
5. **UI scale as a slider with live preview** instead of four fixed steps (`90/100/115/130`).

Owner should veto any of these.
