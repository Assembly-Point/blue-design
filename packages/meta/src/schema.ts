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
  /** The app name, e.g. "APDS". */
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
      png32: z.string().optional(),
      png192: z.string().optional(),
      appleTouch: z.string().optional(),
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
