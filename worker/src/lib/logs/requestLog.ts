/**
 * requestLog.ts: Hono middleware that writes one line per request into the server log ring.
 * Line format: ISO time, method, path, status, duration in ms. The query string is dropped on purpose,
 * so tokens or ids passed in a URL never reach the log, and bodies and headers are never read.
 * The log tail route itself is skipped, so polling the viewer does not flood the ring.
 */

import type { MiddlewareHandler } from 'hono';
import { serverLog } from './ring';

export const formatLogLine = (p: {
  time: string;
  method: string;
  path: string;
  status: number;
  ms: number;
}): string => `${p.time} ${p.method} ${p.path} ${p.status} ${p.ms}ms`;

export const requestLog: MiddlewareHandler = async (c, next) => {
  const start = Date.now();
  await next();
  const path = c.req.path;
  if (path.endsWith('/logs/tail')) return;
  serverLog.append(
    formatLogLine({
      time: new Date(start).toISOString(),
      method: c.req.method,
      path,
      status: c.res.status,
      ms: Date.now() - start,
    }),
  );
};
