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
