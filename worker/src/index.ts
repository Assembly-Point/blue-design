/**
 * index.ts: the entry point of the Cloudflare Worker that serves the whole site
 * Cloudflare calls this file for every request that reaches the Worker, and it decides who answers.
 * Requests under /design/api go to the Hono app in app.ts, which knows the API.
 * Everything else goes to the static assets, with the app security headers added on the way out.
 * The comment in the file explains the fallback: the routing rule in wrangler sends only API paths here, but this path still serves the site when that rule is missing.
 * /design/share?v=<id> also runs here (run_worker_first) so a pasted link previews the view's own title and percent.
 * It also exposes the scheduled handler, which runs the status checks on a timer.
 * Keep this file thin: business logic belongs in the routes and lib folders.
 */

import { app, BASE } from './app';
import type { Env } from './env';
import { APP_CSP, applySecurityHeaders } from './lib/security';
import { shareSummary } from './routes/shares';
import { systemScheduled } from './routes/system';

const SHARE_PATH = /^\/design\/share\/?$/;

/** Writes the view's title and percent into the static share page's title and og/twitter tags. */
async function withShareMeta(req: Request, env: Env, res: Response): Promise<Response> {
  const url = new URL(req.url);
  const id = url.searchParams.get('v');
  if (!id || !res.headers.get('content-type')?.includes('text/html')) return res;
  const s = await shareSummary(env, id).catch(() => null);
  if (!s) return res;
  const title = `${s.title} · ${s.percent} %`;
  const desc = `Avancement : ${s.percent} %. Progress: ${s.percent}%.`;
  const set = (content: string) => ({
    element(el: Element) {
      el.setAttribute('content', content);
    },
  });
  return new HTMLRewriter()
    .on('title', {
      element(el) {
        el.setInnerContent(title);
      },
    })
    .on('meta[property="og:title"]', set(title))
    .on('meta[name="twitter:title"]', set(title))
    .on('meta[name="description"]', set(desc))
    .on('meta[property="og:description"]', set(desc))
    .on('meta[name="twitter:description"]', set(desc))
    .on('meta[property="og:url"]', set(url.toString().replace(/^http:/, 'https:')))
    .transform(res);
}

// Everything outside /design/api goes straight to the static assets (run_worker_first is scoped),
// but keep a fallback so `wrangler dev` without that rule still serves the site.
export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext) {
    const path = new URL(req.url).pathname;
    if (path.startsWith(BASE)) return app.fetch(req, env, ctx);
    let res = await env.ASSETS.fetch(req);
    if (SHARE_PATH.test(path)) res = await withShareMeta(req, env, res);
    const out = new Response(res.body, res);
    applySecurityHeaders(out.headers, APP_CSP);
    return out;
  },
  /** Cron (every 5 minutes): records the uptime history behind /status. */
  scheduled(_event, env, ctx) {
    ctx.waitUntil(systemScheduled(env));
  },
} satisfies ExportedHandler<Env>;
