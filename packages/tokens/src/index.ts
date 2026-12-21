/**
 * index.ts: public entry point of @blue-design/tokens, the design tokens and theme kit every Blue Design app uses.
 *
 * Context: packages/tokens holds the look of the whole suite: skins, light and dark modes, the text
 * scale, the blue-light filter, the units and the Appearance controls. Apps import from '@blue-design/tokens'
 * and do not reach into src/ files, so this barrel is the contract they see.
 * What it exports: the blue-light filter and its rules, the first-paint script (to apply the saved
 * theme before the page draws), the message table, the theme and unit hooks and stores, the
 * ThemePicker and the timescale control, the automatic large-screen scale (viewportScale), and the variants list for the builder.
 * Gotcha: a new public symbol must be re-exported here, or no app can import it.
 */
export { BlueLightFilter } from './BlueLightFilter';
export * from './blueFilter';
export { type MessageKey, tokensMessages, useTokensT } from './catalog';
export { FIRST_PAINT_HTML, FIRST_PAINT_SCRIPT } from './firstPaint';
export { themeStore, unitsStore, useFilterOpacity, useTheme, useUnits } from './react';
export { type PickerVariant, ThemePicker } from './ThemePicker';
export { TimeScale, TimescaleControl, useTimescale } from './TimescaleControl';
export * from './theme';
export * from './timescale';
export * from './units';
export { type VariantMeta, variants } from './variants';
export * from './viewportScale';
