import { Hono } from 'hono';
import { z } from 'zod';
import { type CardTokens, darkSkin, lightSkin } from './card.js';
import { defaultVariantId, variants } from './variants.js';

export interface OgRouteOptions {
  /** Known pages: slug to tokens. Unknown slugs are 404 so the route cannot render arbitrary text. */
  pages: Record<string, Omit<CardTokens, 'colors'>>;
  /** PNG rasterizer, usually `(svg) => svgToPng(svg, wasm, fonts)`. */
  toPng: (svg: string) => Promise<Uint8Array>;
  cacheSeconds?: number;
}

const query = z.object({
  v: z.string().optional(),
  skin: z.enum(['dark', 'light']).default('dark'),
});

/** Mounts `GET /:page.png` (mount it under /og). Pages are an allow-list, so every card is a reviewed one. */
export function ogRoute(opts: OgRouteOptions): Hono {
  const app = new Hono();
  app.get('/:file', async (c) => {
    const file = c.req.param('file');
    if (!file.endsWith('.png')) return c.notFound();
    const page = opts.pages[file.slice(0, -4)];
    if (!page) return c.notFound();
    const q = query.safeParse(c.req.query());
    if (!q.success) return c.json({ error: 'bad query' }, 400);
    const variant = variants.find((x) => x.id === (q.data.v ?? defaultVariantId));
    if (!variant) return c.json({ error: 'unknown variant' }, 400);
    const colors = q.data.skin === 'light' ? lightSkin : darkSkin;
    const png = await opts.toPng(variant.render({ ...page, colors }));
    return new Response(png as BodyInit, {
      headers: {
        'content-type': 'image/png',
        'cache-control': `public, max-age=${opts.cacheSeconds ?? 3600}`,
      },
    });
  });
  return app;
}
