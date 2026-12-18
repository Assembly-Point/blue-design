# Slider icons and no overlapping labels, app-wide

## Asked

Screenshot of the mic loopback panel: "Réverbérat" overlaps its slider. 1. add icons, 2. ensure text does not overlap. Then: "do this for every component of the whole app".

## Plan

- [x] Shared Slider: label wraps, value never squeezed
- [x] Remove the local Slider copy in audio/MixerParts, use the shared one (one source of truth)
- [x] Icons on every Blue Design slider (mic, mixer, send, tempo, audio settings, color picker, demos)
- [x] Other range rows (timescale, filter strength, particles amount, data inspector): icon + wrap-safe
- [x] Look at it in a browser (phone and desktop width, fr)
- [x] Check, commit, push

## Decisions

- Competitor columns in the comparison demos (MUI, shadcn, others) stay as they are: they show the other library on purpose.
- Fixed-width label columns (`w-14`) are the cause of the overlap; labels now size to content and wrap.
- The local Slider in audio/MixerParts is deleted; audio uses the shared `Slider` from @blue-design/ui.
- Found while checking on a phone: responsive.css makes every range 44 px tall, so the gradient track became a thick bar. The track is now a thin centred strip (Slider and `.blue-design-range`).
- Mixer strips widened from w-24 to w-28 so "Départ A" fits beside its icon.
- Left as is: data Inspector range (label sits above the control, no overlap), shell AudioMixer and builder Inspector faders (own `aps-*` styles, buttons already carry icons), commands scrub bar, competitor columns in comparison demos.

## Files touched

- packages/ui: Slider.tsx, ColorPicker.tsx, backdrop.tsx, theme.css
- packages/audio: MixerParts.tsx, MicrophonePanel.tsx, Mixer.tsx, AudioSettingsPage.tsx
- packages/tokens: icons.tsx, ThemePicker.tsx, TimescaleControl.tsx
- apps/site: Particles.tsx, LiveDemos.tsx, demos/Mui.tsx, demo/UiBasicsDemo.tsx

## Changelog line

Sliders now show an icon and long labels (like "Réverbération") wrap instead of overlapping the slider.
  fr: Les curseurs affichent une icône et les longs libellés (comme « Réverbération ») passent à la ligne au lieu de chevaucher le curseur.

## Retro

Duration: about 40 min; Verified how: tsc clean, vitest on audio/ui/tokens (227 pass), Vite dev server plus Playwright screenshots of the mic panel, mixer strips, send panel and tempo at 1000 px and 360 px, fr, dark; Wasted time on: dev server started with the wrong root, onboarding redirect hid the page (set localStorage apds.onboarding.v1 = {"done":true}); Faster next time: run `npx vite apps/site --config apps/site/vite.config.ts` and set that flag first; Perfect? no; Follow-up: light mode and the other skins not looked at; data Inspector range fields have no icon.
