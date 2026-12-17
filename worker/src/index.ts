/**
 * index.ts: the entry point of the Cloudflare Worker that serves the whole site
 * Cloudflare calls this file for every request that reaches the Worker, and it decides who answers.
 * Requests under /design/api go to the Hono app in app.ts, which knows the API.
 * Everything else goes to the static assets, with the app security headers added on the way out.
 * The comment in the file explains the fallback: the routing rule in wrangler sends only API paths here, but this path still serves the site when that rule is missing.
 * It also exposes the scheduled handler, which runs the status checks on a timer.
 * Keep this file thin: business logic belongs in the routes and lib folders.
 */

import { app, BASE } from './app';
import type { Env } from './env';
import { APP_CSP, applySecurityHeaders } from './lib/security';
import { systemScheduled } from './routes/system';

// Everything outside /design/api goes straight to the static assets (run_worker_first is scoped),
// but keep a fallback so `wrangler dev` without that rule still serves the site.
export default {
  fetch(req: Request, env: Env, ctx: ExecutionContext) {
    if (new URL(req.url).pathname.startsWith(BASE)) return app.fetch(req, env, ctx);
    return env.ASSETS.fetch(req).then((res) => {
      const out = new Response(res.body, res);
      applySecurityHeaders(out.headers, APP_CSP);
      return out;
    });
  },
  /** Cron (every 5 minutes): records the uptime history behind /status. */
  scheduled(_event, env, ctx) {
    ctx.waitUntil(systemScheduled(env));
  },
} satisfies ExportedHandler<Env>;
