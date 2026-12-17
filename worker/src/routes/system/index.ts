/**
 * index.ts: mounts the system routes (sign-in, account, roadmap, status) on the API
 * This file is where the system area is assembled: it creates the router and attaches each group under the API base.
 * The auth, account, roadmap and status routers are added in turn, so their paths appear under /design/api.
 * systemScheduled passes the Worker's cron trigger to the status checks, so the status page stays fresh.
 * The base path comes from app.ts, and this file only adds the groups, so it is safe to read as a table of contents.
 * A new system feature gets its own router file and one line here.
 */

import { OpenAPIHono } from '@hono/zod-openapi';
import type { SystemEnv } from '../../lib/system/env';
import { scheduledStatus } from '../../lib/system/status';
import { accountRouter } from './account';
import { accountDeleteRouter } from './account-delete';
import { accountSecurityRouter } from './account-security';
import { authRouter } from './auth';
import type { SysEnv } from './helpers';
import { meDataRouter } from './me-data';
import { roadmapRouter } from './roadmap';
import { statusRouter } from './status';

/** Mount under the `/design/api` base: `app.route('/', systemRoutes)`. */
export const systemRoutes = new OpenAPIHono<SysEnv>();
systemRoutes.route('/', authRouter);
systemRoutes.route('/', accountRouter);
systemRoutes.route('/', accountDeleteRouter);
systemRoutes.route('/', accountSecurityRouter);
systemRoutes.route('/', meDataRouter);
systemRoutes.route('/', roadmapRouter);
systemRoutes.route('/', statusRouter);

/** Cron entry: call from the Worker's `scheduled` handler to record the uptime history. */
export const systemScheduled = (env: SystemEnv) => scheduledStatus(env);
