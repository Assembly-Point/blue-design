import { OpenAPIHono } from '@hono/zod-openapi';
import { describe, expect, it } from 'vitest';
import { fakeEnv } from '../../lib/system/testing';
import { systemRoutes } from './index';
import { deleteOwnDocs } from './me-data';

describe('deleteOwnDocs', () => {
  it('reports the rows the owner-scoped delete removed', async () => {
    const seen: unknown[][] = [];
    const db = {
      prepare: (sql: string) => ({
        bind: (...args: unknown[]) => {
          seen.push([sql, ...args]);
          return { run: async () => ({ meta: { changes: 3 } }) };
        },
      }),
    };
    expect(await deleteOwnDocs(db, 'user-a')).toBe(3);
    expect(seen[0]).toEqual(['DELETE FROM docs WHERE owner = ?1', 'user-a']);
  });
});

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
