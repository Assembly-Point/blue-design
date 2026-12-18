import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ServerLogTail } from './ServerLogTail';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });

describe('ServerLogTail', () => {
  it('lists the lines returned by the tail route, fetching n=200 from the API base', async () => {
    const fake = vi.fn(async () =>
      jsonResponse({
        lines: ['2026-12-17T10:00:00.000Z GET /design/api/health 200 3ms'],
      }),
    );
    vi.stubGlobal('fetch', fake);

    render(<ServerLogTail />);

    expect(
      await screen.findByText('2026-12-17T10:00:00.000Z GET /design/api/health 200 3ms'),
    ).toBeTruthy();
    const url = String(fake.mock.calls[0]?.[0]);
    expect(url).toContain('/design/api/logs/tail?n=200');
  });

  it('shows the error state when the request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ error: 'x' }, 500)),
    );

    render(<ServerLogTail />);

    await waitFor(() => expect(screen.queryByRole('list')).toBeNull());
    expect(await screen.findByText(/indisponible|unavailable/)).toBeTruthy();
  });
});
