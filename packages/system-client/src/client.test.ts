import { describe, expect, it, vi } from 'vitest';
import { ApiError, createSystemClient } from './client';

describe('system client', () => {
  it('sends a vote as PUT json and returns the server truth', async () => {
    const f = vi.fn(async () => Response.json({ id: 'r1', votes: 3, voted: true }));
    const c = createSystemClient('/design/api', f as unknown as typeof fetch);
    expect(await c.vote('r1', true)).toEqual({ id: 'r1', votes: 3, voted: true });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/design/api/roadmap/r1/vote');
    expect(init.method).toBe('PUT');
    expect(init.body).toBe('{"voted":true}');
  });

  it('turns an error body into an ApiError and builds the login url', async () => {
    const f = vi.fn(async () =>
      Response.json({ error: 'Voting is closed on done items' }, { status: 409 }),
    );
    const c = createSystemClient('/design/api', f as unknown as typeof fetch);
    await expect(c.vote('r1', true)).rejects.toMatchObject({
      status: 409,
      message: 'Voting is closed on done items',
    });
    expect(new ApiError(1, 'x')).toBeInstanceOf(Error);
    expect(c.loginUrl('/design/account')).toBe(
      '/design/api/auth/login?returnTo=%2Fdesign%2Faccount',
    );
  });

  it('deletes the signed-in cloud data with DELETE /me/data and returns the count', async () => {
    const f = vi.fn(async () => Response.json({ docs: 4 }));
    const c = createSystemClient('/design/api', f as unknown as typeof fetch);
    expect(await c.deleteMyData()).toEqual({ docs: 4 });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/design/api/me/data');
    expect(init.method).toBe('DELETE');
  });

  it('rejects with the status when signed out', async () => {
    const f = vi.fn(async () => Response.json({ error: 'Not signed in' }, { status: 401 }));
    const c = createSystemClient('/design/api', f as unknown as typeof fetch);
    await expect(c.deleteMyData()).rejects.toMatchObject({ status: 401 });
  });
});
