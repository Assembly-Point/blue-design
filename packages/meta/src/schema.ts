/**
 * schema.ts: the rules a page's link-preview metadata must follow, written as zod schemas.
 *
 * Where it lives: packages/meta, the first thing build.ts runs. It is the single place that says what a valid
 * preview looks like, so every app is held to the same standard.
 *
 * What it gives you: metaSchema checks the title, description, url, site name, locale (a value like fr_CA),
 * and the image (imageSchema: url, width defaulting to 1200, height, alt text). MetaInput is what a caller
 * passes in, MetaData is the cleaned result with defaults filled, and HeadTag is one tag in the output.
 *
 * Worth knowing: the locale must be of the form fr_CA (two lowercase letters, an underscore, two uppercase),
 * so a typo is caught by the schema instead of shipping a wrong preview.
 */
import { z } from 'zod';

const url = z.url();
const locale = z.string().regex(/^[a-z]{2}_[A-Z]{2}$/, 'use a locale like fr_CA');

export const imageSchema = z.object({
  url,
  width: z.number().int().positive().default(1200),
  height: z.number().int().positive().default(630),
  alt: z.string().min(1).max(420),
  type: z.string().default('image/png'),
});

/** Everything a page needs to produce a rich link preview (Messenger, Facebook, X, Slack). */
export const metaSchema = z.object({
  /** The app name, e.g. "Blue Design". */
  app: z.string().min(1),
  /** The page name; omit on a landing page so the title is the app name alone. */
  page: z.string().min(1).optional(),
  description: z.string().min(20).max(200),
  /** Absolute canonical URL of this page. */
  url,
  image: imageSchema,
  locale: locale.default('fr_CA'),
  alternateLocales: z.array(locale).default(['en_CA']),
  type: z.enum(['website', 'article']).default('website'),
  themeColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default('#0d1117'),
  icons: z
    .object({
      svg: z.string().optional(),
      ico: z.string().optional(),
      png16: z.string().optional(),
      png32: z.string().optional(),
      png192: z.string().optional(),
      appleTouch: z.string().optional(),
      /** Safari pinned tab: a one-colour SVG, painted in `maskColor`. */
      maskIcon: z.string().optional(),
      maskColor: z
        .string()
        .regex(/^#[0-9a-fA-F]{6}$/)
        .optional(),
      /** Windows tile: the 150 px image and the colour behind it. */
      msTile: z.string().optional(),
      msTileColor: z
        .string()
        .regex(/^#[0-9a-fA-F]{6}$/)
        .optional(),
    })
    .default({}),
  manifest: z.string().optional(),
  /** Pages that must not be indexed or previewed. */
  noindex: z.boolean().default(false),
});

export type MetaInput = z.input<typeof metaSchema>;
export type MetaData = z.output<typeof metaSchema>;

/** One head tag, kept as data so React, HTML strings and HTMLRewriter share a single source. */
export type HeadTag =
  | { tag: 'title'; text: string }
  | { tag: 'meta'; attrs: Record<string, string> }
  | { tag: 'link'; attrs: Record<string, string> };
