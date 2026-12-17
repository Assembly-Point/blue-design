import { OpenAPIHono } from '@hono/zod-openapi';
import { Scalar } from '@scalar/hono-api-reference';
import type { Env } from './env';
import { cors, csrf, securityHeaders } from './lib/security';
import { tracing } from './otel';
import { health } from './routes/health';
import { items } from './routes/items';
import { push } from './routes/push';
import { systemRoutes } from './routes/system';
import { vetos } from './routes/vetos';

export const BASE = '/design/api';

/** Only mounts: every route lives in its own file under ./routes. */
export const app = new OpenAPIHono<{ Bindings: Env }>().basePath(BASE);
app.use('*', securityHeaders);
app.use('*', tracing());
app.use('*', cors);
app.use('*', csrf);
app.route('/', health);
app.route('/items', items);
app.route('/vetos', vetos);
app.route('/push', push);
app.route('/', systemRoutes);

app.doc('/openapi.json', {
  openapi: '3.1.0',
  info: {
    title: 'APDS API',
    version: '0.2.0',
    description: 'Assembly Point Design System API',
  },
  servers: [{ url: '/' }],
});
app.get('/docs', Scalar({ url: `${BASE}/openapi.json`, pageTitle: 'APDS API' }));

app.notFound((c) => c.json({ error: 'Not found' }, 404));
app.onError((e, c) => {
  console.error(e);
  return c.json({ error: 'Internal error' }, 500);
});
