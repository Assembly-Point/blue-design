/**
 * registry.ts: the catalogue of everything a designer can put on a page, and how each item draws.
 *
 * Where it lives: apps/builder/src. Filled by elements.ts and shapes.ts at start-up, then by
 * discoverPackages(), which finds the variants.ts and builder.ts files of every package.
 * Problem: the builder must not hard-code each component. A new package should show up in the
 * palette, the inspector and the export just by exporting a definition.
 * What it does: holds ComponentDef entries by id, grouped by LAYERS (element, component, system).
 * Each entry has a Zod schema for its props, defaults, and two renderers that always agree: render
 * for React (canvas) and toHtml for the export. VariantMeta objects from a package are wrapped into
 * a ComponentDef by variantToDef. Subscribers are told when the catalogue changes.
 * Gotcha: a package that throws while registering is logged and skipped, so one broken package does
 * not hide the rest. Check the console if a component is missing from the palette.
 */

import { type ComponentSpec, type El, elToHtml, esc, styleString } from '@blue-design/core';
import { elToReact } from '@blue-design/specs';
import type { ReactNode } from 'react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ZodObject, ZodRawShape } from 'zod';
import { z } from 'zod';

export type Layer = 'element' | 'component' | 'system';
export const LAYERS: Layer[] = ['element', 'component', 'system'];

export interface ComponentDef {
  id: string;
  name: string;
  category: string;
  layer: Layer;
  /** Lucide icon name hint, shown in the palette. */
  icon?: string;
  /** Palette grouping and search: the package it came from, the component and the variant name. */
  pkg?: string;
  component?: string;
  variant?: string;
  note?: string;
  schema: ZodObject<ZodRawShape>;
  defaults: Record<string, unknown>;
  /** Container components accept child nodes. */
  container?: boolean;
  render: (props: Record<string, unknown>, children: ReactNode) => ReactNode;
  /** Standalone HTML for the node. `children` is the already exported child markup. */
  toHtml: (props: Record<string, unknown>, children: string) => string;
}

/** What packages export from `variants.ts`. */
export interface VariantMeta {
  id: string;
  component: string;
  name: string;
  note: string;
  render: () => ReactNode;
}

export { type El, elToHtml, esc, styleString };

const defs = new Map<string, ComponentDef>();
const listeners = new Set<() => void>();
let version = 0;

/** A palette entry generated from a ComponentSpec: canvas and export share spec.el. */
export function specToDef(spec: ComponentSpec): ComponentDef {
  return {
    id: spec.id,
    name: spec.name,
    category: spec.category,
    layer: spec.layer,
    icon: spec.icon,
    container: spec.container,
    schema: spec.schema,
    defaults: spec.defaults as Record<string, unknown>,
    render: (p, children) => elToReact(spec.el(p as never), children),
    toHtml: (p, children) => elToHtml(spec.el(p as never), children),
  };
}

export function registerComponent(def: ComponentDef): void {
  defs.set(def.id, def);
  version++;
  for (const l of listeners) l();
}

export const getComponent = (id: string): ComponentDef | undefined => defs.get(id);
export const listComponents = (): ComponentDef[] => [...defs.values()];
export const registryVersion = (): number => version;
export function subscribeRegistry(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Props safe to render: defaults, then stored values, falling back to defaults when invalid. */
export function resolveProps(
  def: ComponentDef,
  stored: Record<string, unknown>,
): Record<string, unknown> {
  const merged = { ...def.defaults, ...stored };
  const parsed = def.schema.safeParse(merged);
  return parsed.success ? (parsed.data as Record<string, unknown>) : { ...def.defaults };
}

function isDef(x: unknown): x is ComponentDef {
  const o = x as Record<string, unknown>;
  return (
    !!o && typeof o === 'object' && 'schema' in o && 'defaults' in o && 'render' in o && 'id' in o
  );
}

function isVariant(x: unknown): x is VariantMeta {
  const o = x as Record<string, unknown>;
  return (
    !!o &&
    typeof o === 'object' &&
    typeof o.id === 'string' &&
    typeof o.render === 'function' &&
    typeof o.name === 'string'
  );
}

/** "ContextMenu" becomes "Context menu". Anything that is not a plain name (a function's source) gives ''. */
export function humanizeComponent(name: string): string {
  if (!/^[A-Za-z][A-Za-z0-9 ]*$/.test(name)) return '';
  const words = name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** The palette name of a variant: the component first, then the variant ("Context menu, floating"). */
export function variantName(component: string, variant: string): string {
  const c = humanizeComponent(component);
  if (!c) return variant;
  return `${c}, ${variant.charAt(0).toLowerCase()}${variant.slice(1)}`;
}

/** Turns a package `VariantMeta` into a palette entry. Variants have no props; they render as shipped. */
export function variantToDef(pkg: string, v: VariantMeta): ComponentDef {
  const safe = () => {
    try {
      return v.render();
    } catch {
      return null;
    }
  };
  return {
    id: `${pkg}:${v.component}:${v.id}`,
    name: variantName(v.component, v.name),
    category: pkg,
    pkg,
    component: v.component,
    variant: v.name,
    note: v.note,
    layer: 'component',
    schema: z.object({}),
    defaults: {},
    // A variant that renders nothing throws here, so the canvas shows its "could not render" note
    // instead of an empty box.
    render: () => {
      const node = v.render();
      if (node === null || node === undefined) throw new Error(`variant ${v.id} rendered nothing`);
      return createElement('div', { 'data-variant': v.id }, node);
    },
    toHtml: () =>
      `<div data-variant="${esc(v.id)}">${renderToStaticMarkup(createElement('div', null, safe()))}</div>`,
  };
}

/** Registers everything a package module exports: ComponentDef objects and VariantMeta lists. */
export function registerModule(pkg: string, mod: Record<string, unknown>): number {
  let n = 0;
  for (const value of Object.values(mod)) {
    const items = Array.isArray(value) ? value : [value];
    for (const item of items) {
      if (isDef(item)) {
        registerComponent(item);
        n++;
      } else if (isVariant(item)) {
        registerComponent(variantToDef(pkg, item));
        n++;
      }
    }
  }
  return n;
}

/** Finds `packages/<pkg>/src/variants.ts` and `builder.ts` modules built by other packages. */
export function discoverPackages(): void {
  const mods = import.meta.glob('../../../packages/*/src/{variants,builder}.{ts,tsx}', {
    eager: true,
  }) as Record<string, Record<string, unknown>>;
  for (const [path, mod] of Object.entries(mods)) {
    const pkg = /packages\/([^/]+)\//.exec(path)?.[1] ?? 'package';
    // The specs variants are prop presets of the plain elements (box, text, circle...), which the
    // inspector already offers as properties, so they would only repeat the elements in the palette.
    if (pkg === 'specs' && /variants\.tsx?$/.test(path)) continue;
    try {
      registerModule(pkg, mod);
    } catch (e) {
      console.warn(`[builder] could not register ${path}`, e);
    }
  }
}
