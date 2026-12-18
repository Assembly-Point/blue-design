/**
 * logs.ts: GET /logs/tail returns the last n request lines kept by this isolate.
 * The site's ServerLogTail viewer polls it. n is validated with Zod: an integer from 1 to 200, default 200.
 * Lines come from lib/logs (no query strings, bodies or headers), so the route can stay public.
 */

import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
import type { Env } from '../env';
import { serverLog } from '../lib/logs/ring';
import { json } from './common';

export const logs = new OpenAPIHono<{ Bindings: Env }>();

const TailQuery = z.object({
  n: z.coerce.number().int().min(1).max(200).optional().openapi({ example: 50 }),
});
const TailResponse = z.object({ lines: z.array(z.string()) });

logs.openapi(
  createRoute({
    method: 'get',
    path: '/logs/tail',
    tags: ['Logs'],
    summary: 'Last request lines kept by this Worker isolate, oldest first',
    request: { query: TailQuery },
    responses: { 200: { description: 'Lines', ...json(TailResponse) } },
  }),
  (c) => {
    const { n } = c.req.valid('query');
    return c.json({ lines: serverLog.tail(n ?? 200) }, 200);
  },
);
