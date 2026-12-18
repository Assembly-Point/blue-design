import type { StorageAdapter } from '@apds/core/storage';
import { type AssistantProvider, createFakeProvider, PersonaChips } from '@apds/systems';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createSiteAssistant } from './assistantLive';

function memoryAdapter(): StorageAdapter {
  const m = new Map<string, string>();
  return {
    get length() {
      return m.size;
    },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => {
      m.set(k, v);
      return true;
    },
    removeItem: (k) => {
      m.delete(k);
    },
  };
}

/** Records the system prompt of every request, so the persona effect can be checked. */
function recordingProvider(): { provider: AssistantProvider; systems: string[] } {
  const systems: string[] = [];
  const inner = createFakeProvider({ delayMs: 0 });
  return {
    systems,
    provider: {
      ...inner,
      stream(req, signal) {
        systems.push(req.system);
        return inner.stream(req, signal);
      },
    },
  };
}

afterEach(() => cleanup());

describe('live assistant demo', () => {
  it('streams a sent message into the store', async () => {
    const a = createSiteAssistant({
      provider: createFakeProvider({ delayMs: 0 }),
      adapter: memoryAdapter(),
    });
    await a.send('bonjour');
    const [user, reply] = a.store.getState().messages;
    expect(user?.text).toBe('bonjour');
    expect(reply?.text).toContain('You asked: bonjour');
    expect(reply?.streaming).toBe(false);
  });

  it('stop aborts the reply in flight and keeps the partial text without an error', async () => {
    const a = createSiteAssistant({
      provider: createFakeProvider({ delayMs: 5 }),
      adapter: memoryAdapter(),
    });
    const pending = a.send('une longue question');
    setTimeout(() => a.stop(), 15);
    await pending;
    const reply = a.store.getState().messages[1];
    expect(reply?.streaming).toBe(false);
    expect(reply?.error).toBeUndefined();
    expect(reply?.text.split(' ').length).toBeLessThan(14);
  });

  it('reloads the saved history from storage', async () => {
    const adapter = memoryAdapter();
    const first = createSiteAssistant({ provider: createFakeProvider({ delayMs: 0 }), adapter });
    await first.send('se souvenir');
    const again = createSiteAssistant({ provider: createFakeProvider({ delayMs: 0 }), adapter });
    const texts = again.store.getState().messages.map((m) => m.text);
    expect(texts[0]).toBe('se souvenir');
    expect(texts).toHaveLength(2);
    again.clear();
    const cleared = createSiteAssistant({ provider: createFakeProvider({ delayMs: 0 }), adapter });
    expect(cleared.store.getState().messages).toHaveLength(0);
  });

  it('a persona chip change alters the system prompt of the next message', async () => {
    const { provider, systems } = recordingProvider();
    const a = createSiteAssistant({ provider, adapter: memoryAdapter() });
    render(<PersonaChips assistant={a} lang="en" />);
    await a.send('before');
    fireEvent.click(screen.getByRole('button', { name: 'Formal' }));
    await a.send('after');
    expect(systems).toHaveLength(2);
    expect(systems[1]).not.toBe(systems[0]);
    expect(a.store.getState().persona.tone).toBe('formal');
  });
});
