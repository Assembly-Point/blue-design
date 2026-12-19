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
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);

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
  /**
   * Browser bar colour in light mode. When set, theme-color is written twice with a
   * prefers-color-scheme media query (themeColor for dark, this for light), as iOS Safari 15+,
   * Chrome on Android and installed PWAs read the matching one.
   */
  themeColorLight: hex.optional(),
  /** The color-scheme meta: tells the browser which built-in colours (scrollbars, form controls) to use before CSS loads. */
  colorScheme: z.enum(['dark light', 'light dark', 'dark', 'light']).default('dark light'),
  /**
   * Home-screen app tags. iOS reads apple-mobile-web-app-* (title under the icon, status bar look) and
   * Chrome reads mobile-web-app-capable. `title` defaults to the app name; keep it under about 12
   * characters, or iOS cuts it under the icon.
   * statusBar 'black-translucent' draws the page under the iPhone status bar: only pick it when the
   * viewport has viewport-fit=cover and the layout pads with env(safe-area-inset-top), as Chess does,
   * or the top of the app hides behind the clock. 'default' is the safe choice.
   */
  webApp: z
    .object({
      title: z.string().min(1).max(30).optional(),
      statusBar: z.enum(['default', 'black', 'black-translucent']).default('default'),
    })
    .default({ statusBar: 'default' }),
  /**
   * schema.org structured data. Search engines and AI assistants read it without running scripts.
   * Setting it writes one <script type="application/ld+json"> WebApplication block.
   */
  structuredData: z
    .object({
      /** schema.org applicationCategory, for example "DesignApplication" or "GameApplication". */
      category: z.string().min(1),
      alternateName: z.string().optional(),
      /** Languages the app speaks, as BCP 47 tags (fr-CA, en). */
      languages: z.array(z.string()).default(['fr-CA', 'en']),
      /** Free apps should say so: Google shows the price in results. */
      free: z.boolean().default(true),
    })
    .optional(),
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
  | { tag: 'link'; attrs: Record<string, string> }
  /** Only application/ld+json today; `text` is already safe to put between script tags. */
  | { tag: 'script'; attrs: Record<string, string>; text: string };
