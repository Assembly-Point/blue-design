/**
 * spec.ts: the one contract every Blue Design component is described by.
 *
 * Where it lives: @blue-design/core, so the builder, the wiki, the Vetos page and the components.json
 * manifest all read the same object and cannot drift apart.
 * Problem: components were listed by hand in the builder registry, the wiki and the variants
 * files, so a new component had to be added in several places.
 * What it does: defines ComponentSpec (id, layer, props schema, variants, states, a11y notes,
 * i18n keys, demo props, wiki copy), the small El description both canvas and export derive from,
 * and pure helpers: defineSpec, specToHtml, specIssues (the contract check) and specManifest.
 * Gotcha: this file must stay free of React and DOM; renderers for React live in @blue-design/specs.
 */
import type { ZodObject, ZodRawShape } from 'zod';
import { z } from 'zod';

export type SpecLayer = 'element' | 'component' | 'system';

/** The states every component must answer for, even when the answer is "not applicable". */
export const SPEC_STATES = ['empty', 'loading', 'error', 'disabled'] as const;
export type SpecState = (typeof SPEC_STATES)[number];

/** A tiny element description: the canvas (React) and the export (HTML string) both derive from it. */
export interface El {
  tag: string;
  attrs?: Record<string, string | number | boolean | undefined>;
  style?: Record<string, string | number | undefined>;
  /** Plain text content, escaped on output. */
  text?: string;
  /** Raw inner markup (trusted, built by the element itself). */
  html?: string;
}

export interface Bilingual {
  en: string;
  fr: string;
}

export interface SpecVariant<P> {
  id: string;
  name: string;
  /** One sentence on what makes this option different. */
  note: string;
  /** Props that differ from the defaults. */
  props: Partial<P>;
}

export interface ComponentSpec<S extends ZodObject<ZodRawShape> = ZodObject<ZodRawShape>> {
  id: string;
  name: string;
  layer: SpecLayer;
  category: string;
  /** Lucide icon name hint, shown in the palette. */
  icon?: string;
  /** Container components accept child nodes. */
  container?: boolean;
  schema: S;
  defaults: z.infer<S>;
  /** Structure only (tag, aria, tokens): the skin comes from the tokens stylesheet. */
  el: (props: z.infer<S>) => El;
  variants: SpecVariant<z.infer<S>>[];
  /** How the component behaves in each state, or "n/a: reason". Every state must be answered. */
  states: Record<SpecState, string>;
  a11y: string[];
  /** Message keys the component's visible words come from; empty when it only shows user content. */
  i18nKeys: string[];
  /** Props for the wiki demo. */
  demo: Partial<z.infer<S>>;
  wiki: Bilingual;
}

/** Keeps `defaults`, `variants` and `demo` typed against the schema. */
export function defineSpec<S extends ZodObject<ZodRawShape>>(
  spec: ComponentSpec<S>,
): ComponentSpec {
  return spec as unknown as ComponentSpec;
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

/** Props safe to render: defaults, then stored values, falling back to defaults when invalid. */
export function specProps(spec: ComponentSpec, stored: Record<string, unknown> = {}) {
  const merged = { ...spec.defaults, ...stored };
  const parsed = spec.schema.safeParse(merged);
  return parsed.success ? (parsed.data as Record<string, unknown>) : { ...spec.defaults };
}

/**
 * Headless output: structure, classes and aria only, with no inline style. An app that loads its
 * own skin (CSS on the ap-* classes and --ap-* tokens) restyles every component without forking.
 */
export const headless = (el: El): El => ({ ...el, style: undefined });

export const specToHtml = (
  spec: ComponentSpec,
  props: Record<string, unknown>,
  children = '',
  opts: { headless?: boolean } = {},
) => {
  const el = spec.el(specProps(spec, props) as never);
  return elToHtml(opts.headless ? headless(el) : el, children);
};

/** The contract check: returns one sentence per problem, empty when the spec is complete. */
export function specIssues(spec: ComponentSpec, knownI18nKeys?: ReadonlySet<string>): string[] {
  const out: string[] = [];
  const bad = (m: string) => out.push(`${spec.id}: ${m}`);
  if (!/^[a-z][a-z0-9-]*$/.test(spec.id)) bad('id must be lowercase kebab-case');
  if (!spec.defaults || !spec.schema.safeParse(spec.defaults).success)
    bad('defaults fail the schema');
  for (const s of SPEC_STATES) if (!spec.states[s]?.trim()) bad(`missing state "${s}"`);
  if (!spec.a11y.length) bad('needs at least one a11y note');
  if (!spec.wiki.en.trim() || !spec.wiki.fr.trim()) bad('wiki copy needs en and fr');
  if (!spec.variants.length) bad('needs at least one variant');
  const ids = new Set<string>();
  for (const v of spec.variants) {
    if (ids.has(v.id)) bad(`duplicate variant "${v.id}"`);
    ids.add(v.id);
    if (!spec.schema.safeParse({ ...spec.defaults, ...v.props }).success)
      bad(`variant "${v.id}" fails the schema`);
  }
  if (!spec.schema.safeParse({ ...spec.defaults, ...spec.demo }).success)
    bad('demo fails the schema');
  if (knownI18nKeys)
    for (const k of spec.i18nKeys) if (!knownI18nKeys.has(k)) bad(`unknown i18n key "${k}"`);
  return out;
}

export interface SpecManifestEntry {
  id: string;
  name: string;
  layer: SpecLayer;
  category: string;
  container: boolean;
  props: { name: string; type: string; default: unknown }[];
  variants: { id: string; name: string; note: string }[];
  states: Record<SpecState, string>;
  a11y: string[];
  i18nKeys: string[];
  wiki: Bilingual;
}

/** One row per prop for the wiki props tables and the manifest. */
export function propRows(spec: ComponentSpec): SpecManifestEntry['props'] {
  return Object.entries(spec.schema.shape).map(([name, field]) => {
    const json = z.toJSONSchema(field as z.ZodType, { unrepresentable: 'any' }) as {
      type?: string;
      enum?: unknown[];
    };
    const type = json.enum ? json.enum.map(String).join(' | ') : (json.type ?? 'any');
    return { name, type, default: (spec.defaults as Record<string, unknown>)[name] };
  });
}

/** The public catalogue served at /design/components.json. */
export function specManifest(specs: ComponentSpec[]): {
  version: 1;
  components: SpecManifestEntry[];
} {
  return {
    version: 1,
    components: specs.map((s) => ({
      id: s.id,
      name: s.name,
      layer: s.layer,
      category: s.category,
      container: !!s.container,
      props: propRows(s),
      variants: s.variants.map(({ id, name, note }) => ({ id, name, note })),
      states: s.states,
      a11y: s.a11y,
      i18nKeys: s.i18nKeys,
      wiki: s.wiki,
    })),
  };
}
