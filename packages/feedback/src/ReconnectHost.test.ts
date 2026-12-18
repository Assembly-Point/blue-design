import { describe, expect, it } from 'vitest';
import { makeProbe } from './ReconnectHost';

const reply = (body: string, status: number, type: string) =>
  (async () => new Response(body, { status, headers: { 'content-type': type } })) as typeof fetch;

describe('makeProbe', () => {
  it('counts an OK JSON answer as the API being there', async () => {
    expect(await makeProbe('/x', reply('{"ok":true}', 200, 'application/json'))()).toBe(true);
  });

  it('does not count a static fallback page (200 HTML) as an answer', async () => {
    expect(await makeProbe('/x', reply('<!doctype html>', 200, 'text/html'))()).toBe(false);
  });

  it('does not count an error status as an answer', async () => {
    expect(await makeProbe('/x', reply('{"ok":false}', 500, 'application/json'))()).toBe(false);
  });
});
