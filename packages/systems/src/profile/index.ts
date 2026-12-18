/**
 * index.ts: public entry point of the profile system (the account card and the preferences)
 *
 * Context: apps show the signed-in person's name and colour, and let them choose their language,
 * theme, density and motion. Apps import the profile from '@blue-design/systems' and never from these files.
 * What it exposes: the screens (Profile: ProfileCard and PreferencesForm) and the data rules (model:
 * the schemas, the defaults, the safe parser and the update helpers).
 * Gotcha: this file only re-exports, so importing it has no side effects.
 */
export * from './model';
export * from './Profile';
