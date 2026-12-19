/**
 * paletteIcons.ts: which icon each palette entry shows, and in which order the groups come.
 *
 * Where it lives: apps/builder/src, read by Palette.tsx.
 * Problem: every entry used the same cube, so 120 entries looked identical.
 * What it does: iconFor picks an icon by element id (circle, square and triangle each get their own
 * shape), then by a word in the component name (table, toast, spinner...), then by the package.
 * PACKAGE_ORDER lists the groups in the order a designer expects: interface first, specialist last.
 * Gotcha: a new package needs no entry here, it falls back to the box icon and sorts last.
 */
import {
  AppWindow,
  Bell,
  BellRing,
  Blocks,
  Bot,
  Box,
  Calendar,
  ChartBar,
  ChartGantt,
  Circle,
  CircleExclamationPoint,
  Clock,
  Columns3,
  Command,
  Component,
  Gauge,
  Image,
  Keyboard,
  Languages,
  LayoutGrid,
  ListTree,
  Loader,
  type LucideIcon,
  Map as MapIcon,
  Menu,
  MousePointerClick,
  Orbit,
  Palette,
  PanelsTopLeft,
  Printer,
  Rows3,
  Save,
  ScrollText,
  Shapes,
  Share2,
  Square,
  Table2,
  TextCursorInput,
  Triangle,
  Type,
  UserRound,
  WifiOff,
  Workflow,
} from 'lucide-react';
import type { ComponentDef } from './registry';

/** The plain elements, by id: each shape gets its own icon instead of the spec's shared one. */
const ELEMENT_ICON: Record<string, LucideIcon> = {
  box: Square,
  text: Type,
  button: MousePointerClick,
  input: TextCursorInput,
  image: Image,
  stack: Rows3,
  grid: LayoutGrid,
  icon: Shapes,
  circle: Circle,
  square: Square,
  triangle: Triangle,
};

const PACKAGE_ICON: Record<string, LucideIcon> = {
  ui: Component,
  data: Table2,
  charts: ChartBar,
  feedback: Bell,
  commands: Command,
  shell: PanelsTopLeft,
  systems: Blocks,
  adaptive: Gauge,
  tokens: Palette,
  three: Orbit,
  meta: Share2,
};

/** First match wins: a word in the component name. */
const WORD_ICON: [RegExp, LucideIcon][] = [
  [/spinner/i, Loader],
  [/gantt/i, ChartGantt],
  [/kanban/i, Columns3],
  [/calendar/i, Calendar],
  [/table|ledger/i, Table2],
  [/tree/i, ListTree],
  [/history/i, Clock],
  [/shortcut/i, Keyboard],
  [/palette|command/i, Command],
  [/menu/i, Menu],
  [/push|notification|bell/i, BellRing],
  [/toast/i, Bell],
  [/offline|reconnect/i, WifiOff],
  [/error/i, CircleExclamationPoint],
  [/confirm|sheet|dialog|modal/i, AppWindow],
  [/language/i, Languages],
  [/theme/i, Palette],
  [/map/i, MapIcon],
  [/profile|preferences/i, UserRound],
  [/assistant|persona|voice/i, Bot],
  [/workflow|runhistory|pipeline|queue/i, Workflow],
  [/save|backup/i, Save],
  [/label|print/i, Printer],
  [/poster|preview/i, Image],
  [/credits|licen/i, ScrollText],
  [/shell|settings|splash|banner/i, PanelsTopLeft],
];

export function iconFor(def: ComponentDef): LucideIcon {
  const byId = ELEMENT_ICON[def.id];
  if (byId) return byId;
  const word = WORD_ICON.find(([re]) => re.test(def.component ?? ''));
  return word?.[1] ?? PACKAGE_ICON[def.pkg ?? ''] ?? Box;
}

/** Group order in the palette; a package not listed comes after these, alphabetically. */
export const PACKAGE_ORDER = [
  'ui',
  'data',
  'charts',
  'feedback',
  'commands',
  'shell',
  'systems',
  'adaptive',
  'tokens',
  'three',
  'meta',
];
