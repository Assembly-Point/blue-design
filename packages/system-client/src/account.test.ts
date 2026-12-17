import { describe, expect, it, vi } from 'vitest';
import { createSystemClient } from './client';

describe('system client account deletion', () => {
  it('posts the typed confirmation word to /account/delete', async () => {
    const f = vi.fn(async () => Response.json({ ok: true }));
    const c = createSystemClient('/design/api', f as unknown as typeof fetch);
    await c.deleteAccount('DELETE');
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/design/api/account/delete');
    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"confirm":"DELETE"}');
  });
});
