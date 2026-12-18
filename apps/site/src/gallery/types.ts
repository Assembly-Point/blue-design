/**
 * types.ts: the shape of one entry of the component documentation.
 *
 * Where it lives: apps/site/src/gallery, read by ComponentDocs.tsx and filled by the docs.*.tsx files.
 * Problem: the Components page must say what each component is AND run it with the farm's own content.
 * What it does: one ComponentDoc per design-system component, with the words, the props, where it runs in
 * the app and a Demo that renders it with blueberry-farm content.
 * Gotcha: `name` is the exact name the lens (<Ds name>) uses; its lowercase-hyphen form is the page anchor.
 */
import type { ComponentType } from 'react';
import type { Text } from '../farm/domain';

export type GroupId = 'ui' | 'data' | 'charts' | 'commands' | 'feedback' | 'three' | 'shell';
export type StateId = 'empty' | 'loading' | 'error' | 'disabled';
/** name, type, default (omit when the prop is required). */
export type PropRow = readonly [name: string, type: string, fallback?: string];

export interface ComponentDoc {
  name: string;
  group: GroupId;
  /** Other names a page may give its lens frame; each one anchors on the same section. */
  aliases?: readonly string[];
  /** Gives the demo the full width, under the description, for components that need room. */
  wide?: boolean;
  /** What the component is, in a sentence or two. */
  what: Text;
  props: readonly PropRow[];
  variants?: readonly string[];
  states?: readonly StateId[];
  /** Route under /design where the component works in Bleuet. */
  app: string;
  /** What it does in the tool, shown above the live demo. */
  where: Text;
  Demo: ComponentType;
}

/** Keeps entries typed without widening them. */
export const doc = (d: ComponentDoc): ComponentDoc => d;
