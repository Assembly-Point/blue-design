/**
 * app.ts: builds the Hono API app that serves everything under /design/api
 * This file assembles the whole API: it creates the OpenAPI app, sets the base path, and mounts each route group.
 * BASE is the path prefix shared with the worker entry and the front end, so every URL is written once.
 * The shared middleware (tracing, security headers, CORS and the CSRF origin check) is attached here.
 * The health, items, push and system routes are mounted here, and the OpenAPI document and the Scalar docs UI are served from this app.
 * index.ts imports this file and sends only /design/api requests here, so static pages never pass through Hono.
 * Add a new route group here, and add its security decisions in lib/security.ts if it changes state.
 */

import { OpenAPIHono } from '@hono/zod-openapi';
import { Scalar } from '@scalar/hono-api-reference';
import type { Env } from './env';
import { requestLog } from './lib/logs/requestLog';
import { cors, csrf, securityHeaders } from './lib/security';
import { tracing } from './otel';
import { aiRouter } from './routes/ai';
import { assistantChat } from './routes/assistant-chat';
import { docs } from './routes/docs';
import { files } from './routes/files';
import { health } from './routes/health';
import { items } from './routes/items';
import { logs } from './routes/logs';
import { push } from './routes/push';
import { systemRoutes } from './routes/system';

export const BASE = '/design/api';

/** Only mounts: every route lives in its own file under ./routes. */
export const app = new OpenAPIHono<{ Bindings: Env }>().basePath(BASE);
app.use('*', securityHeaders);
app.use('*', tracing());
app.use('*', cors);
app.use('*', csrf);
app.use('*', requestLog);
app.route('/', health);
app.route('/', logs);
app.route('/', assistantChat);
app.route('/', aiRouter);
app.route('/items', items);
app.route('/docs', docs);
app.route('/files', files);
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
