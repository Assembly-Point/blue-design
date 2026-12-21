/**
 * index.ts: public entry point of @blue-design/commands, the shared command, menu, palette and shortcut kit
 *
 * Context: Blue Design apps share one set of power-user controls: a Ctrl+K palette, right-click and
 * long-press menus, undo and redo with a history panel, keyboard shortcuts with a cheat sheet,
 * and fuzzy search. This package gives every app the same behaviour, driven by one command registry.
 * Apps import from '@blue-design/commands' only; the files behind it can be reorganised safely.
 * What it exposes, grouped: the menus (ContextMenu, FloatingMenu, KebabMenu, SheetMenu), the
 * palettes (Spotlight, TopBar, Sheet and the PaletteHost that opens them), search (SearchBox,
 * HighlightText, fuzzy matching), history (undo, redo, timeline and diff views), shortcuts (combo
 * parsing, conflict finding, the cheat sheet and the rebind panel), the command registry itself,
 * and the labels helper (commandsMessages, useLang) that picks French or English text.
 * Gotcha: this file only re-exports, so importing it has no side effects.
 */

export { AppContextMenu, type AppContextMenuProps, type ContextMark } from './AppContextMenu';
export { AI_MODE_ID, type AskAi, aiMode, aiSource } from './aiMode';
export { type AppMenuActions, type AppMenuHit, appMenu } from './appMenu';
export type { ContextMenuProps, ContextTrigger } from './ContextMenu';
export { FloatingMenu, Kbd, KebabMenu, MenuList, SheetMenu, useContextMenu } from './ContextMenu';
export { editDistance, fold, fuzzyMatch, highlightRuns, rank } from './fuzzy';
export { HighlightText } from './HighlightText';
export type { UseHistory } from './HistoryUI';
export {
  DiffView,
  ScrubHistoryPanel,
  SplitHistoryPanel,
  TimelineHistoryPanel,
  UndoToolbar,
  useHistory,
} from './HistoryUI';
export {
  createHistory,
  diffLines,
  filterEntries,
  type HistoryFilter,
  jumpTo,
  pushState,
  redo,
  timeline,
  undo,
} from './history';
export { commandsMessages, type Lang, localized, useLang } from './i18n';
export {
  clampToViewport,
  itemsFromRegistry,
  type MenuItem,
  menuFromRegistry,
  type PaletteItem,
  type PaletteMode,
  type PaletteSource,
  parseQuery,
} from './logic';
export {
  openCommandPalette,
  PaletteHost,
  type PaletteProps,
  SheetPalette,
  SpotlightPalette,
  TopBarPalette,
} from './Palette';
export {
  type CommandContext,
  type CommandDef,
  type CommandRegistry,
  createRegistry,
  labelOf,
  registry,
} from './registry';
export { SearchBox, type SearchBoxProps } from './SearchBox';
export { CheatSheet, RebindPanel, useCheatSheetKey } from './ShortcutPanels';
export {
  type ParsedSearch,
  parseSearchOperators,
  removeOperator,
  type SearchOperator,
} from './searchOperators';
export { trackSearch } from './searchTracking';
export {
  comboParts,
  createShortcutMap,
  eventToCombo,
  findConflicts,
  installShortcuts,
  normalizeCombo,
  type ShortcutMap,
} from './shortcuts';
