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
import type { ReactNode } from 'react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ZodObject, ZodRawShape } from 'zod';
import { z } from 'zod';

export type Layer = 'element' | 'component' | 'system';
export const LAYERS: Layer[] = ['element', 'component', 'system'];

/** A tiny element description: both the canvas (React) and the export (HTML string) derive from it. */
export interface El {
  tag: string;
  attrs?: Record<string, string | number | boolean | undefined>;
  style?: Record<string, string | number | undefined>;
  /** Plain text content, escaped on output. */
  text?: string;
  /** Raw inner markup (trusted, built by the element itself). */
  html?: string;
}

export interface ComponentDef {
  id: string;
  name: string;
  category: string;
  layer: Layer;
  /** Lucide icon name hint, shown in the palette. */
  icon?: string;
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

const VOID = new Set(['img', 'input', 'br', 'hr']);

export const esc = (s: unknown): string =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string,
  );

const kebab = (k: string) => k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

export function styleString(style: El['style']): string {
  return Object.entries(style ?? {})
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${kebab(k)}:${typeof v === 'number' && k !== 'fontWeight' ? `${v}px` : v}`)
    .join(';');
}

function attrString(attrs: El['attrs']): string {
  return Object.entries(attrs ?? {})
    .filter(([, v]) => v !== undefined && v !== false)
    .map(([k, v]) => (v === true ? k : `${k}="${esc(v)}"`))
    .join(' ');
}

export function elToHtml(el: El, children = ''): string {
  const attrs = attrString({ ...el.attrs, style: styleString(el.style) || undefined });
  const open = `<${el.tag}${attrs ? ` ${attrs}` : ''}>`;
  if (VOID.has(el.tag)) return open;
  return `${open}${el.html ?? (el.text !== undefined ? esc(el.text) : '')}${children}</${el.tag}>`;
}

const reactAttr: Record<string, string> = { class: 'className', for: 'htmlFor' };

export function elToReact(el: El, children?: ReactNode): ReactNode {
  const props: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(el.attrs ?? {})) {
    if (v !== undefined && v !== false) props[reactAttr[k] ?? k] = v;
  }
  props.style = Object.fromEntries(Object.entries(el.style ?? {}).filter(([, v]) => v !== ''));
  if (VOID.has(el.tag)) return createElement(el.tag, props);
  if (el.html !== undefined) props.dangerouslySetInnerHTML = { __html: el.html };
  return createElement(
    el.tag,
    props,
    ...(el.html !== undefined ? [] : [el.text, children].filter((c) => c !== undefined)),
  );
}

type ElementSpec<S extends ZodObject<ZodRawShape>> = Omit<
  ComponentDef,
  'schema' | 'defaults' | 'render' | 'toHtml' | 'layer'
> & {
  layer?: Layer;
  schema: S;
  defaults: z.infer<S>;
  el: (props: z.infer<S>) => El;
};

/** Defines a component from a single El description, so canvas and export cannot drift. */
export function defineElement<S extends ZodObject<ZodRawShape>>(
  spec: ElementSpec<S>,
): ComponentDef {
  const { el, layer, ...rest } = spec;
  return {
    ...rest,
    layer: layer ?? 'element',
    defaults: spec.defaults as Record<string, unknown>,
    render: (p, children) => elToReact(el(p as z.infer<S>), children),
    toHtml: (p, children) => elToHtml(el(p as z.infer<S>), children),
  };
}

const defs = new Map<string, ComponentDef>();
const listeners = new Set<() => void>();
let version = 0;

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
    name: v.name,
    category: pkg,
    layer: 'component',
    schema: z.object({}),
    defaults: {},
    render: () => createElement('div', { 'data-variant': v.id }, safe()),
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
    try {
      registerModule(pkg, mod);
    } catch (e) {
      console.warn(`[builder] could not register ${path}`, e);
    }
  }
}
