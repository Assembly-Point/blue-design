/**
 * types.ts: the shape of one entry of the component documentation.
 *
 * Where it lives: apps/site/src/gallery, read by ComponentDocs.tsx and filled by the docs.*.tsx files.
 * Problem: the Components page must say what each component is for AND run it with sample data.
 * What it does: one ComponentDoc per design-system component, with the words (what it is, when to use it), the
 * props, variants and states, the sample screen that uses it and a Demo that renders it with fictional
 * blueberry data. Keyboard, mobile and theming notes are shared per group (see catalog.pages.ts).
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
  /** When to use it, and when not to: one or two sentences. */
  use?: Text;
  props: readonly PropRow[];
  variants?: readonly string[];
  states?: readonly StateId[];
  /** Route under /design of the sample screen that uses the component. */
  app: string;
  /** A short caption of the sample data shown in the live example. */
  where: Text;
  Demo: ComponentType;
}

/** Keeps entries typed without widening them. */
export const doc = (d: ComponentDoc): ComponentDoc => d;
