import { OpenAPIHono } from '@hono/zod-openapi';
import type { SystemEnv } from '../../lib/system/env';
import { scheduledStatus } from '../../lib/system/status';
import { authRouter } from './auth';
import type { SysEnv } from './helpers';
import { roadmapRouter } from './roadmap';
import { statusRouter } from './status';

/** Mount under the `/design/api` base: `app.route('/', systemRoutes)`. */
export const systemRoutes = new OpenAPIHono<SysEnv>();
systemRoutes.route('/', authRouter);
systemRoutes.route('/', roadmapRouter);
systemRoutes.route('/', statusRouter);

/** Cron entry: call from the Worker's `scheduled` handler to record the uptime history. */
export const systemScheduled = (env: SystemEnv) => scheduledStatus(env);
