import { Copy } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { type CommandDef, createRegistry, labelOf } from './registry';

function def(id: string, extra: Partial<CommandDef> = {}): CommandDef {
  return {
    id,
    label: { fr: `Étiquette ${id}`, en: `Label ${id}` },
    icon: Copy,
    scope: 'global',
    run: vi.fn(),
    ...extra,
  };
}

describe('createRegistry', () => {
  it('finds a registered command and forgets it after the returned cleanup runs', () => {
    const r = createRegistry();
    const off = r.register(def('copy'));
    expect(r.get('copy')?.id).toBe('copy');
    off();
    expect(r.get('copy')).toBeUndefined();
  });

  it('lists the scopes in use, each once', () => {
    const r = createRegistry();
    r.register(def('a', { scope: 'editor' }), def('b', { scope: 'editor' }), def('c'));
    expect(r.scopes().sort()).toEqual(['editor', 'global']);
  });

  it('does not run a command that its when() hides', () => {
    const r = createRegistry();
    const run = vi.fn();
    r.register(def('save', { run, when: () => false }));
    expect(r.run('save')).toBe(false);
    expect(run).not.toHaveBeenCalled();
  });

  it('runs an available command and reports that it ran', () => {
    const r = createRegistry();
    const run = vi.fn();
    r.register(def('save', { run }));
    expect(r.run('save', { target: 1 })).toBe(true);
    expect(run).toHaveBeenCalledWith({ target: 1 });
  });

  it('notifies subscribers and bumps the version on every change', () => {
    const r = createRegistry();
    const seen = vi.fn();
    const stop = r.subscribe(seen);
    const v0 = r.version();
    const off = r.register(def('x'));
    expect(seen).toHaveBeenCalledTimes(1);
    expect(r.version()).toBeGreaterThan(v0);
    off();
    expect(seen).toHaveBeenCalledTimes(2);
    stop();
    r.register(def('y'));
    expect(seen).toHaveBeenCalledTimes(2);
  });

  it('gives the label in the asked language', () => {
    expect(labelOf(def('copy', { label: { fr: 'Copier', en: 'Copy' } }), 'fr')).toBe('Copier');
    expect(labelOf(def('copy', { label: { fr: 'Copier', en: 'Copy' } }), 'en')).toBe('Copy');
  });
});
