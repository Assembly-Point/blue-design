/**
 * crossQuestions.ts: the 22 questions every variant must answer for the whole family of apps.
 *
 * Where it lives: apps/vetos/src, read by CrossApp.tsx. The questions themselves come from the
 * synthesis document (docs/SYNTHESIS.md, section 3).
 * Problem: the same component is used by many apps, and a variant can look fine in one while
 * breaking another. A shared checklist makes the review consistent from one variant to the next.
 * What it does: exports the list of questions. Each has a stable id, cross/01 to cross/22, used
 * as the key of every saved answer.
 * Gotcha: keep the ids stable even when wording changes. Renumbering would orphan answers already saved.
 */
/** The 22 cross-app questions from docs/SYNTHESIS.md section 3. Ids are stable: cross/01 to cross/22. */
export interface CrossQuestion {
  id: string;
  title: string;
  /** The proposal text, as written in the synthesis. */
  proposal: string;
  /** True when the synthesis gives no default: the comment carries the pick. */
  open: boolean;
}

const q = (n: number, title: string, proposal: string, open = false): CrossQuestion => ({
  id: `cross/${String(n).padStart(2, '0')}`,
  title,
  proposal,
  open,
});

export const CROSS_QUESTIONS: CrossQuestion[] = [
  q(
    1,
    'Token namespaces',
    "One --ap-* set, skins override only that. Veto if you want to keep any app's names (F --bg/--p1/--acc, B --tp-* plus per-view --cal-*/--gantt-*/--kb-*, A --bg/--fg and --c1/--c2, P --bg-base/--accent-primary, VM --vvd-*).",
  ),
  q(
    2,
    'Dark-first or light-first',
    'Both, via light-dark(), default follows the OS. F, Ch, A and AP "Night panel" are dark-first; M uses light-dark(); AP "Quiet light" is light-first.',
  ),
  q(
    3,
    'Default accent',
    'Needs one APDS default and a skin list. F #2f81f7, AP #7CF2C4 (night) or #0b6b4c (light), P orange #e08a4f.',
    true,
  ),
  q(
    4,
    'Number of skins',
    '4 to 5 skins with plain names, drop the joke names. Say in the comment which of Biseau retro, Vitre, Rayures fines, Studio doux, Aeroform, Prism, Bloom and Frost survive.',
  ),
  q(
    5,
    'Corner style',
    'Pick a default radius scale: F 6/10/16 px is the only written one. Square 0 px retro (F Win98, B retro, P aero 3 px) against rounded (H 999 px pills).',
    true,
  ),
  q(
    6,
    'Confirm pattern',
    'Undo snackbar for reversible actions, inline confirm for irreversible ones, modal only when others are affected. No native confirm.',
  ),
  q(
    7,
    'Context menu and command palette',
    'Build both on one command registry. Veto if you want palette only.',
  ),
  q(
    8,
    'Notifications',
    'A bell with an unread count, plus a toast, plus a notice rail. Pick which one is the default.',
    true,
  ),
  q(
    9,
    'Roadmap layout',
    'Choose between B tabs with a status filter, kanban columns, or a ranked list with a progress rail.',
    true,
  ),
  q(
    10,
    'Theme persistence',
    'Local first, synced to the account when signed in. Veto if per-device is wanted.',
  ),
  q(
    11,
    'Language',
    'French default, English by browser language, and the switch is always visible.',
  ),
  q(
    12,
    'Sounds',
    'Silent by default, one mixer, no sound in core. Veto each sound set: P theme-sounds (7 kinds), Ch splash dink, H music cycle.',
  ),
  q(13, 'Splash', 'Boot loader shown only after a delay, and skippable.'),
  q(14, 'Voice chat', 'Out of core unless you ask (P Orville voice).'),
  q(15, 'Maps', 'MapLibre plus R3F. Ignore the IM code, take its panel and timeline design.'),
  q(16, '3D', 'The APDS 3D demo comes from H and VM, not Ch (a CPU ray-caster).'),
  q(17, 'Data fetching', 'React + TanStack Query + Zustand, no globals on window.'),
  q(
    18,
    'Mono font',
    'Mono only for ids, paths and versions. AP defines --mono as Lexend: a mono family must be chosen.',
    true,
  ),
  q(
    19,
    'Reserved names',
    'Do not reuse "statut" (B: Trello categories), "dock" (F: two meanings) or "inspector" (F: two UIs).',
  ),
  q(
    20,
    'Third-party design names',
    'Rename "Aeroform", "Frost Finder" and "98\'s Desktop" in P themes before publishing.',
  ),
  q(
    21,
    'Brand and licence',
    'vvd-icons is private (@vvd/icons 0.1.0) and must not be edited in parallel: APDS consumes it, and icon gaps go back as a separate PR.',
  ),
  q(
    22,
    'Basemap provider',
    'Decide the basemap provider: P uses direct OSM tiles with no attribution seen.',
    true,
  ),
];
