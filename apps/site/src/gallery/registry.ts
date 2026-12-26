/**
 * registry.ts: every documented component of the design system, grouped by package.
 *
 * Where it lives: apps/site/src/gallery. Read by ComponentDocs.tsx (the Components page).
 * Problem: the lens links each <Ds name> to /design/components#name, so every name a page uses must have a
 * section with that anchor.
 * What it does: lists the docs in reading order and tells which anchors exist (names and aliases).
 * Gotcha: add a component by writing its doc in one of the docs.*.tsx files and listing it here.
 */
import { slugOf } from '../farm/lensScan';
import { BOARD_DOCS } from './docs.boards';
import { CHART_DOCS } from './docs.charts';
import { CONTROL_DOCS } from './docs.controls';
import { DIFF_DOCS } from './docs.diff';
import { DISPLAY_DOCS } from './docs.display';
import { EDITOR_DOCS } from './docs.editor';
import { FIELD_DOCS } from './docs.fields';
import { LAYOUT_DOCS } from './docs.layout';
import { MORE_DOCS } from './docs.more';
import { NAVIGATION_DOCS } from './docs.navigation';
import { PLANNING_DOCS } from './docs.planning';
import { SYSTEM_DOCS } from './docs.system';
import { TABLE_DOCS } from './docs.tables';
import type { ComponentDoc, GroupId } from './types';

export const DOCS: readonly ComponentDoc[] = [
  ...CONTROL_DOCS,
  ...FIELD_DOCS,
  ...DISPLAY_DOCS,
  ...DIFF_DOCS,
  ...LAYOUT_DOCS,
  ...EDITOR_DOCS,
  ...NAVIGATION_DOCS,
  ...TABLE_DOCS,
  ...BOARD_DOCS,
  ...PLANNING_DOCS,
  ...CHART_DOCS,
  ...SYSTEM_DOCS,
  ...MORE_DOCS,
];

export const GROUPS: readonly { id: GroupId; pkg: string }[] = [
  { id: 'ui', pkg: '@blue-design/ui' },
  { id: 'data', pkg: '@blue-design/data' },
  { id: 'charts', pkg: '@blue-design/charts' },
  { id: 'commands', pkg: '@blue-design/commands' },
  { id: 'feedback', pkg: '@blue-design/feedback' },
  { id: 'three', pkg: '@blue-design/three' },
  { id: 'shell', pkg: '@blue-design/shell' },
];

/** Every anchor a lens link can land on: component names and their aliases. */
export const ANCHORS: readonly string[] = DOCS.flatMap((d) => [d.name, ...(d.aliases ?? [])]).map(
  slugOf,
);
