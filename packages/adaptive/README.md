# @blue-design/adaptive

Adaptive performance: the app notices an underpowered device and switches to economy mode (battery with a leaf) on its own. It is always visible, always reversible, and the person's choice always wins.

## Philosophy

- Detect, do not assume: memory, cores, battery (level and charging), Save-Data, connection type, reduced motion and data, GPU renderer, and live frame times (fps, long-frame ratio, sustained low fps as a heat proxy).
- Explain: every decision comes with plain reasons ("Low memory (2 GB)", "Battery saver (15%)", "Slow connection").
- Be calm: 4 s of sustained trouble to go lighter, 45 s between automatic changes, 30 s of health (and 90 s between rises) to come back, one rung at a time. Every automatic downgrade can be undone.
- Modes: Full, Balanced, Economy, plus Auto (default). Picking one is remembered (versioned localStorage, synced across tabs).

## Adopt it in 5 lines

```tsx
import '@blue-design/adaptive/adaptive.css';
import { EconomyButton, startAdaptive, usePerfProfile } from '@blue-design/adaptive';

startAdaptive(); // once, at boot: sets <html data-perf="full|balanced|economy">
<EconomyButton />; // top bar icon; <AdaptivePerformancePanel /> for the Performance settings section
const { pixelRatioCap, shadows, chartAnimation, pollingMultiplier } = usePerfProfile();
```

CSS does the rest in economy: no transitions, no looping motion, `--ap-backdrop-blur: 0px`, no shadows. Use `data-perf-loop` on looping animations and `data-perf-pausable` on media so they stop.

## Pieces

- `core` (no React): `recommend`, `collectSignals`, `AdaptiveController`, `perfProfile(mode)`, `toThreeQuality(mode)`, `toChartMotion`, `toPollInterval`. Every signal is a pure function over an injectable `Env`.
- `@blue-design/three` follows the mode when quality is Auto (economy caps it at Low, Balanced at Medium; a weaker GPU still wins).
- `controller.simulate(WEAK_DEVICE)` fakes a weak device (the demo uses it). `controller.setNotifier(toasts)` shows the Undo toast with `@blue-design/feedback`.
