/**
 * status.ts: the public route that serves the service status report
 * The status page calls this route to show which services are up, how the last build went and the recent history.
 * It reads the report through getStatusReport, which uses the cache so visitors do not trigger fresh checks each time.
 * The build state comes from the same cache, so the page shows one consistent picture.
 * The route is read-only and does not change any state.
 * Changing what a service means happens in lib/system/status.ts, not here.
 */

import { BuildSchema, StatusReportSchema } from '@blue-design/system-client/schemas';
import { OpenAPIHono } from '@hono/zod-openapi';
import { getBuild } from '../../lib/system/build';
import { getStatusReport } from '../../lib/system/status';
import { json, route, type SysEnv } from './helpers';

export const statusRouter = new OpenAPIHono<SysEnv>();

statusRouter.openapi(
  route({
    method: 'get',
    path: '/status',
    tags: ['Status'],
    summary:
      'Own services and third parties (Google, Cloudflare, GitHub): a verdict plus one row each',
    responses: { 200: { description: 'Status report, cached 60 s', ...json(StatusReportSchema) } },
  }),
  async (c) => c.json(await getStatusReport(c.env), 200),
);

statusRouter.openapi(
  route({
    method: 'get',
    path: '/build',
    tags: ['Status'],
    summary: 'Build version, build time and the latest GitHub Actions run with an ETA',
    responses: { 200: { description: 'Build info', ...json(BuildSchema) } },
  }),
  async (c) => c.json(await getBuild(c.env), 200),
);
