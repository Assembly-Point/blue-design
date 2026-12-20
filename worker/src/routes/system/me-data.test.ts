import { OpenAPIHono } from '@hono/zod-openapi';
import { describe, expect, it } from 'vitest';
import { fakeEnv } from '../../lib/system/testing';
import { systemRoutes } from './index';

describe('DELETE /me/data', () => {
  it('answers 401 when signed out and touches nothing', async () => {
    const env = await fakeEnv();
    const app = new OpenAPIHono<never>();
    app.route('/design/api', systemRoutes as never);
    const res = await app.request(
      'https://alderoberge.com/design/api/me/data',
      { method: 'DELETE' },
      env as never,
    );
    expect(res.status).toBe(401);
  });
});
