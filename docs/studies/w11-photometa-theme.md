# W11 study: vvd-photo-metadata theme, console, banner, AI assistant and voice

Scope: `C:\Users\demersa\Documents\GitHub\vvd-photo-metadata` main tree only (worktrees, `tmp/`, `.tokenade/` ignored). Read-only. Excerpts, not full files.

## 1. Inventory

| Feature | File | Key names |
|---|---|---|
| Theme style + mode model | `src/vvd_photo/web/static/theme-core.js` (469 lines) | `THEME_STYLES`, `THEME_MODES`, `THEME_GROUPS`, `THEME_TEXT` (fr/en), `THEME_SWATCH`, `THEME_STYLE_ICONS`, `applyTheme(style, mode)`, `setTheme`, `setThemeMode`, `renderThemeMenu`, `renderSettingsThemePicker`, `initThemeToggle` |
| Theme sound effects | `src/vvd_photo/web/static/theme-sounds.js` (599 lines) | IIFE, `VvdThemeSounds.play(kind, arg)`, kinds: sparkle, leaf, type, folder, found, finale, themeSwitch |
| Header theme menu CSS | `src/vvd_photo/web/static/themes/theme-picker.css` (97 lines) | `.theme-picker`, `.theme-menu`, `.theme-menu-item[aria-checked]`, `.theme-menu-swatch`, `.theme-menu-group` |
| Per-theme token files | `src/vvd_photo/web/static/themes/aero.css`, `dark-aero-macos.css`, `fonts/fonts.css` | `--bg-base`, `--text-main`, `--accent-primary`, `--radius-md`, `--glass-bg`, `--glass-blur`, `--font-sans` |
| Pill radius generator | `scripts/gen_theme_pills.py` | writes `themes/_pills.css`; `--pill-square-radius` |
| Startup ASCII banner | `src/vvd_photo/banner.py` (126 lines) | `print_startup_banner(file)`, `_BANNER_ROWS` (rabbit), `_TITLE = "PHOTOTHÈQUE"`, `_ORANGE = "#e08a4f"`, `_ANSI_ORANGE`, `_print_plain` fallback, `_CARROT_ROWS` (usage not checked) |
| Attention / status panels | `src/vvd_photo/console_dialog.py` (140 lines) | `print_dialog(body, kind, title, subtitle, file)`, `_KIND_STYLES` (attention, success, keep, error, warning, info, launch) |
| Console window host | `src/vvd_photo/console_host.py` (207 lines) | `ascii_art(text, width=78)`, `_GLYPHS` (5-row block font), `banner(title, about, command, cwd, log_path)`, `launch()`, `run()`, `main()`, `MAX_LOG_BYTES = 5 MB`, `EARLY_EXIT_SECONDS = 60` |
| AI workflow assistant (studio) | `src/vvd_photo/autosubs/studio/assistant.py` (301 lines) | `plan_with_llm`, `plan_with_rules`, `apply_patch`; ops `add_node`, `connect`, `set_config`, `remove_node` |
| Orville voice chat | `web/static/orville-voice.js` (337), `orville-voice-worker.js` (52), `orville-speech.js` (100), `orville-voice-loader.js`, `orville-voice-words.js`, `orville-converse.js` (333) | `listen()`, `loudness()`, outline/ripple canvas, module worker, `interrupt(words)` |
| Orville glow and workspace skin | `web/static/orville-glow.js` (165), `orville-ui.js` (183) | canvas outline; `OrvilleUI.css()`, tokens `--ow-*` scoped to `#tab-home.ow` |
| Orville read-aloud and composer | `web/static/orville-composer.js` (267), `orville-entities.js` | `Listen` button, read-aloud switch (localStorage `vvd_orville_voice_auto`) |

## 2. How the best ones work and why they are good

- **Theme core (style x mode).** Style (7 families) and light/dark/auto mode are independent. `applyTheme` sets `data-theme` and `data-mode` on `<html>`; CSS keys on `:root[data-theme="X"][data-mode="dark"]`. Auto removes the attribute so the OS media query decides. Good: any style works in both modes.
- **Live preview and persistence.** `applyTheme` applies without persisting, so onboarding can hover-preview; `setTheme` persists. Legacy values (`system`, `light`, `dark`) are migrated on read.
- **Grouped, labelled picker.** Four groups (Par défaut, Bureau, Verger, Éclat) with an icon and a CSS gradient swatch per style and mode, so each choice is visible before it is picked.
- **Pill generator.** `gen_theme_pills.py` scans `style.css` for rounded components (radius ≥14px or 999px, skipping circles and small parts) and emits a selector list. Square themes (Aero, Win98) reset it to `--pill-square-radius: 3px`. Good: one rule, no hand-maintained list.
- **Banner never breaks startup.** `print_startup_banner` wraps everything in try/except and falls back to plain ANSI. Orange title uses 256-colour 208 and a `force_terminal` flag so colour survives piped launches.
- **Console host.** Runs the real command in its own window, copies output to a log with a 5 MB rotation, and keeps the window open for 60 s after an early crash so the error can be read. Banner text is block letters built from a small glyph table.
- **Voice outline.** Mic is read only for loudness (no recording); the outline shimmers even without a mic (`catch` is silent). Speech is synthesized in a module worker so the page does not freeze.
- **Assistant as patch.** The AI returns operations, and `apply_patch` validates each one against the node registry, so the model can only propose legal edits. An offline keyword planner exists, so no model is required.

## 3. Flaws and what to avoid

- `console_host.py` banner text is inconsistent with French typography: `"Dossier : "` has a space before the colon, `"Commande: "` does not. AGENTS.md asks for a non-breaking space before `:`.
- `theme-core.js` style names reference other vendors' design languages ("Aeroform", "Lucid Fluent", "Frost Finder", "Prism Glass", "Bloom Pop", "98's Desktop"). Naming risk if the app is ever published; not checked with a lawyer.
- `fonts/fonts.css` sets `--font-sans` and `--font-display` to Lexend with `!important`, while `aero.css` sets Segoe UI. Whether this overrides every theme depends on load order, not verified.
- Two pill-radius systems exist side by side (`_pills.css` generated list plus per-theme overrides). Keep the generator as the only source.
- `orville-ui.js` builds its CSS as one long concatenated JS string. Hard to lint or diff; avoid for new work.
- Open follow-ups in `handoffs/OPEN.md`: voice echo and silence timeout untested on hardware; voice model M1 not checked for French; web search sends questions to the internet without consent; `/statut` theme does not follow Photothèque.
- Converse interrupt thresholds (3 words, 1.2 s, per handoff note) are hard-coded in `orville-converse.js` `interrupt()`.
- Mixed ES5 (`orville-*.js`, "ES5 on purpose") and module code (`orville-voice-worker.js`). Two conventions in one feature.

## 4. Design tokens seen

Values as found in the files (not a complete list):

- Colours, default style: brand orange `#e08a4f` (banner, dark accent); Aero `--bg-base #eaf0f8`, `--text-main #1a1a1a`, `--accent-primary #2f7fd6`; dark Aero/macOS `--bg-base #12171f`, `--text-main #eef3fa`, `--accent-primary #4aa3ff`.
- Glass: `--glass-bg color-mix(in srgb, #f4f8fd 82%, transparent)` (light), `--glass-blur blur(12px) saturate(1.7)`, `--popover-bg` (opaque glass over `--bg-base`), `--glass-shadow`.
- Radius: `--radius-md 3px` (Aero), `--radius-full`, `--pill-square-radius 3px` for square themes, `--ow-r-sm 8px`, `--ow-r-md 12px`, `--ow-r-lg 22px`, `--ow-r-pill 999px`.
- Spacing (Orville workspace): `--ow-s1 4px`, `--ow-s2 8px`, `--ow-s3 12px`, `--ow-s4 16px`, `--ow-s5 24px`, `--ow-s6 32px`.
- Type: `--font-sans` and `--font-display` Segoe UI (Aero), Lexend (fonts.css); `--font-mono`; `--ow-fs-sm .82rem`, `--ow-fs 1rem`, `--ow-fs-lg 1.08rem`, `--ow-lh 1.6`.
- Widths: `--ow-w-read 46rem`, `--ow-w-chat 56rem`, `--ow-w-wide 72rem`, `--ow-side 272px`.
- Motion: `--ow-t 150ms`.
- Voice outline palette: `#ff8fd0`, `#78d2ff`, `#af8cff`, `#82f0c8`, `#ffd7a0`.
- Console kinds: bright_red, green, cyan, yellow (Rich styles).

## 5. Port to React notes

- `ThemeProvider` with `useTheme()`: state `{ style, mode }`, derived `resolvedMode` from `matchMedia('(prefers-color-scheme: dark)')`; writes `data-theme`/`data-mode` in an effect. Persist with two keys. Zustand fits; the styles list is the single source.
- `<ThemeMenu />`: props `style`, `mode`, `onSelect(style)`, `onMode(mode)`; keyboard: Escape closes; items use `role="menuitemradio"` and `aria-checked`.
- `<ThemeSwatch style mode />`: pure, CSS gradient from a `SWATCH` map.
- `<ModeToggle />`: sun, moon, monitor icons from `MODE_ICON`.
- `<ThemePreview style mode onHover />`: onboarding hover preview calls `applyTheme` without persisting.
- `useThemeSounds()`: returns `play(kind, arg)`, returns `false` when the caller should play its default. Needs a Web Audio context created on first gesture.
- `<VoiceOrb />` or `<ConverseOutline />`: canvas, props `level` (0 to 1), `active`, `palette`; `useMicLevel(enabled)` reads an `AnalyserNode`, no recording.
- `useSpeech({ auto })`: owns a Worker, exposes `speak(text)`, `stop()`, `progress`, `failed`; `cleanForSpeech(text)` strips links, code blocks and URLs before speaking.
- `<StartupBanner />` is CLI only (Python). In Blue Design, port only as an optional dev-server console banner (`console.log` with ANSI, or a `vite` plugin hook).
- `<AssistantPatchPreview ops onAccept onReject />`: shows each `add_node`/`connect`/`set_config`/`remove_node` before apply. `applyPatch` validates against a typed registry (Zod schema per op).

## 6. Variants worth offering

1. **Aeroform glass**: translucent `--glass-bg` with `blur(12px) saturate(1.7)`, square 3px corners, Segoe UI (existing as `aero`).
2. **Prism Glass**: gradient background with glass panels, rounded pills (existing as `ios26`).
3. **Bloom Pop Material**: lilac-on-cream, pill shapes, Material-style swatches (existing as `material`).
4. **Frost Finder neutral**: flat grey, near-black text, minimal glass (existing as `macos`).
5. **Carrot banner**: swap the rabbit for the unused `_CARROT_ROWS` art in `banner.py`, same orange title (proposed; check the rows render before choosing).

Owner to veto: any of the seven existing styles, the sound effects, the rabbit banner.
