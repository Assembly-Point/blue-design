import { describe, expect, it } from 'vitest';
import { toChartMotion, toThreeQuality } from './adapters';
import { reasonText, switchedText } from './catalog';
import {
  AdaptiveController,
  NEUTRAL_ENV,
  RATE_LIMIT_MS,
  SUSTAIN_DOWN_MS,
  SUSTAIN_UP_MS,
  WEAK_DEVICE,
} from './controller';
import { applyToRoot, type RootLike } from './dom';
import { FrameSampler } from './frames';
import { perfProfile } from './profile';
import { collectSignals, gpuSignal, recommend } from './signals';
import { parseStored, readStored, STORAGE_KEY, serializeStored, writeStored } from './storage';
import type { AutoChange, Env, EnvSnapshot } from './types';

function fakeEnv(initial: Partial<EnvSnapshot> = {}) {
  let snap: EnvSnapshot = { ...NEUTRAL_ENV, ...initial };
  const subs = new Set<() => void>();
  const env: Env = {
    read: () => snap,
    subscribe: (fn) => {
      subs.add(fn);
      return () => subs.delete(fn);
    },
  };
  return {
    env,
    set(p: Partial<EnvSnapshot>) {
      snap = { ...snap, ...p };
    },
  };
}

function memStorage(seed?: string) {
  const m = new Map<string, string>(seed ? [[STORAGE_KEY, seed]] : []);
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    m,
  };
}

const fakeRoot = () => {
  const attrs = new Map<string, string>();
  const root: RootLike & { attrs: Map<string, string> } = {
    attrs,
    setAttribute: (k, v) => void attrs.set(k, v),
    removeAttribute: (k) => void attrs.delete(k),
  };
  return root;
};

describe('signal scoring', () => {
  it('a strong device scores 0 and stays in full', () => {
    const r = recommend(
      collectSignals(
        { ...NEUTRAL_ENV, deviceMemory: 8, cores: 12, battery: { level: 0.9, charging: false } },
        null,
      ),
    );
    expect(r.score).toBe(0);
    expect(r.mode).toBe('full');
    expect(r.reasons).toEqual([]);
  });
  it('low memory, battery saver and a slow network add up to economy with readable reasons', () => {
    const r = recommend(collectSignals({ ...NEUTRAL_ENV, ...WEAK_DEVICE }, null));
    expect(r.mode).toBe('economy');
    expect(r.reasons.map((s) => reasonText(s, 'en'))).toEqual([
      'Battery saver (15%)',
      'Low memory (2 GB)',
      'Slow connection (2g)',
    ]);
    expect(reasonText(r.reasons[1] as never, 'fr')).toBe('Mémoire faible (2 Go)');
  });
  it('charging cancels a low battery', () => {
    const r = recommend(
      collectSignals({ ...NEUTRAL_ENV, battery: { level: 0.05, charging: true } }, null),
    );
    expect(r.score).toBe(0);
  });
  it('Save-Data alone reaches economy; reduced motion alone only balanced', () => {
    expect(recommend(collectSignals({ ...NEUTRAL_ENV, saveData: true }, null)).mode).toBe(
      'economy',
    );
    expect(recommend(collectSignals({ ...NEUTRAL_ENV, reducedMotion: true }, null)).mode).toBe(
      'balanced',
    );
  });
  it('detects software renderers from the GPU string', () => {
    expect(gpuSignal('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))').weight).toBe(50);
    expect(gpuSignal('NVIDIA GeForce RTX 4070').weight).toBe(0);
    expect(gpuSignal(null).weight).toBe(0);
  });
  it('frame signals need enough samples and flag a low fps and many long frames', () => {
    const few = collectSignals(NEUTRAL_ENV, { fps: 10, longFrameRatio: 0.9, samples: 5 });
    expect(recommend(few).score).toBe(0);
    const many = recommend(
      collectSignals(NEUTRAL_ENV, { fps: 20, longFrameRatio: 0.4, samples: 60 }),
    );
    expect(many.reasons.map((s) => s.id)).toEqual(['fps', 'longFrames']);
  });
});

describe('frame sampler', () => {
  it('computes fps and the long-frame ratio, and ignores tab sleep gaps', () => {
    const s = new FrameSampler(60000);
    let t = 0;
    for (let i = 0; i < 40; i++) {
      t += 20;
      s.push(t); // 50 fps
    }
    for (let i = 0; i < 10; i++) {
      t += 80;
      s.push(t); // slow frames
    }
    s.push(t + 5000); // asleep: not counted
    const st = s.stats();
    expect(st?.samples).toBe(49);
    expect(st?.longFrameRatio).toBeCloseTo(10 / 49, 2);
    expect(st?.fps).toBeLessThan(50);
  });
});

describe('profile table', () => {
  it('lowers every cost from full to economy', () => {
    const f = perfProfile('full');
    const e = perfProfile('economy');
    expect(f).toMatchObject({
      pixelRatioCap: 2,
      shadows: true,
      ao: true,
      targetFps: 60,
      chartAnimation: true,
    });
    expect(e).toMatchObject({
      pixelRatioCap: 1,
      shadows: false,
      ao: false,
      aa: 'none',
      targetFps: 30,
      animationScale: 0,
      chartAnimation: false,
      pollingMultiplier: 3,
      blur: false,
      threeFrameloop: 'demand',
    });
    expect(perfProfile('balanced').particles).toBeLessThan(1);
  });
  it('a switched-off effect group keeps its full values even in economy', () => {
    const p = perfProfile('economy', { ...parseStored(null).effects, blur: false, three: false });
    expect(p.blur).toBe(true);
    expect(p.pixelRatioCap).toBe(2);
    expect(p.shadows).toBe(false);
  });
  it('adapters map modes to the 3D ceiling and chart motion', () => {
    expect(toThreeQuality('full')).toBeNull();
    expect(toThreeQuality('balanced')).toBe('medium');
    expect(toThreeQuality('economy')).toBe('low');
    expect(toChartMotion(perfProfile('economy'))).toBe(0);
    expect(toChartMotion(perfProfile('full'))).toBe(300);
  });
});

describe('css attribute application', () => {
  it('sets data-perf and the effect flags for economy, clears them for full', () => {
    const r = fakeRoot();
    applyToRoot(r, perfProfile('economy'), 'auto');
    expect(Object.fromEntries(r.attrs)).toEqual({
      'data-perf': 'economy',
      'data-perf-source': 'auto',
      'data-perf-motion': 'off',
      'data-perf-blur': 'off',
      'data-perf-shadows': 'off',
    });
    applyToRoot(r, perfProfile('full'), 'full');
    expect(Object.fromEntries(r.attrs)).toEqual({
      'data-perf': 'full',
      'data-perf-source': 'user',
    });
    applyToRoot(r, perfProfile('balanced'), 'auto');
    expect(r.attrs.get('data-perf-motion')).toBe('reduced');
  });
});

describe('persistence', () => {
  it('round-trips, drops another version and garbage', () => {
    const s = { pref: 'economy' as const, effects: { ...parseStored(null).effects, blur: false } };
    expect(parseStored(serializeStored(s))).toEqual(s);
    expect(parseStored(JSON.stringify({ v: 99, pref: 'economy' })).pref).toBe('auto');
    expect(parseStored('{nope').pref).toBe('auto');
    expect(parseStored(JSON.stringify({ v: 1, pref: 'turbo' })).pref).toBe('auto');
  });
  it('the controller saves the override and a second controller (another tab) reads it', () => {
    const st = memStorage();
    const a = new AdaptiveController({ env: fakeEnv().env, storage: st });
    a.setPref('economy');
    a.setEffect('shadows', false);
    expect(readStored(st).pref).toBe('economy');
    const b = new AdaptiveController({ env: fakeEnv().env, storage: st });
    expect(b.getState().mode).toBe('economy');
    expect(b.getState().effects.shadows).toBe(false);
    st.setItem(STORAGE_KEY, serializeStored({ pref: 'full', effects: b.getState().effects }));
    b.reloadFromStorage();
    expect(b.getState().mode).toBe('full');
    writeStored(null, { pref: 'auto', effects: b.getState().effects }); // no storage: no throw
  });
});

describe('controller: hysteresis, rate limit, override, undo', () => {
  const setup = (initial: Partial<EnvSnapshot> = {}) => {
    const e = fakeEnv(initial);
    const toasts: string[] = [];
    const root = fakeRoot();
    const c = new AdaptiveController({
      env: e.env,
      root,
      now: () => 0,
      notifier: { undoable: (o) => void toasts.push(o.title) },
      describe: (ch) => ({ title: `to ${ch.to}`, label: 'Undo' }),
    });
    return { e, c, toasts, root };
  };

  it('boots straight into the mode the static signals recommend', () => {
    const { c, root } = setup(WEAK_DEVICE);
    expect(c.getState().mode).toBe('economy');
    expect(root.attrs.get('data-perf')).toBe('economy');
  });

  it('downgrades only after the signal holds for 4 s', () => {
    const { e, c } = setup();
    e.set({ saveData: true });
    c.tick(1000);
    expect(c.getState().mode).toBe('full');
    c.tick(1000 + SUSTAIN_DOWN_MS - 1);
    expect(c.getState().mode).toBe('full');
    c.tick(1000 + SUSTAIN_DOWN_MS);
    expect(c.getState().mode).toBe('economy');
  });

  it('a blip shorter than the sustain window changes nothing', () => {
    const { e, c } = setup();
    e.set({ saveData: true });
    c.tick(1000);
    e.set({ saveData: false });
    c.tick(3000);
    e.set({ saveData: true });
    c.tick(5000);
    c.tick(8000);
    expect(c.getState().mode).toBe('full');
  });

  it('rate limits automatic changes to one per 45 s, and goes back up slowly', () => {
    const { e, c } = setup({ reducedMotion: true }); // balanced at boot
    expect(c.getState().mode).toBe('balanced');
    e.set({ saveData: true });
    c.tick(100_000);
    c.tick(100_000 + SUSTAIN_DOWN_MS);
    expect(c.getState().mode).toBe('economy');
    const t0 = 100_000 + SUSTAIN_DOWN_MS;
    // Back to a good device: nothing moves before the upgrade window.
    e.set({ saveData: false, reducedMotion: false });
    c.tick(t0 + 1000);
    c.tick(t0 + SUSTAIN_UP_MS - 1);
    expect(c.getState().mode).toBe('economy');
    c.tick(t0 + SUSTAIN_UP_MS + 1); // recovered long enough, but the 45 s rate limit still holds
    expect(c.getState().mode).toBe('economy');
    c.tick(t0 + RATE_LIMIT_MS);
    expect(c.getState().mode).toBe('balanced'); // one rung only
    // A new problem right away is gated by the 45 s rate limit.
    const t1 = t0 + RATE_LIMIT_MS;
    e.set({ saveData: true });
    c.tick(t1 + 1);
    c.tick(t1 + SUSTAIN_DOWN_MS + 2);
    expect(c.getState().mode).toBe('balanced');
    c.tick(t1 + RATE_LIMIT_MS + 5000);
    expect(c.getState().mode).toBe('economy');
  });

  it('the person’s override always wins over the signals', () => {
    const { e, c, root } = setup(WEAK_DEVICE);
    c.setPref('full');
    expect(c.getState().mode).toBe('full');
    e.set({ saveData: true });
    c.tick(50_000);
    c.tick(60_000);
    expect(c.getState().mode).toBe('full');
    expect(root.attrs.get('data-perf')).toBe('full');
    expect(root.attrs.get('data-perf-source')).toBe('user');
    c.setPref('auto');
    expect(c.getState().mode).toBe('economy');
  });

  it('offers Undo after an automatic switch and Undo restores the mode and keeps Auto quiet', () => {
    const { e, c, toasts } = setup();
    e.set({ saveData: true });
    c.tick(1000);
    c.tick(1000 + SUSTAIN_DOWN_MS);
    expect(c.getState().mode).toBe('economy');
    expect(c.getState().undo).toMatchObject({ from: 'full', to: 'economy' });
    expect(toasts).toEqual(['to economy']);
    c.undoAuto();
    expect(c.getState().mode).toBe('full');
    expect(c.getState().undo).toBeNull();
    c.tick(2000 + 2 * SUSTAIN_DOWN_MS + RATE_LIMIT_MS); // quiet period: Auto does not fight the Undo
    expect(c.getState().mode).toBe('full');
  });

  it('a manual choice raises no Undo and no toast', () => {
    const { c, toasts } = setup();
    c.setPref('economy');
    expect(c.getState().undo).toBeNull();
    expect(toasts).toEqual([]);
  });

  it('the simulator shows a weak device at once and Reset clears everything', () => {
    const { c } = setup();
    c.simulate(WEAK_DEVICE);
    expect(c.getState()).toMatchObject({ mode: 'economy', simulated: true });
    c.simulate(null);
    expect(c.getState().mode).toBe('full');
    c.setPref('economy');
    c.setEffect('blur', false);
    c.reset();
    expect(c.getState()).toMatchObject({ pref: 'auto', mode: 'full' });
    expect(c.getState().effects.blur).toBe(true);
  });

  it('low fps over a hidden-free window pushes toward a lighter mode', () => {
    const { c } = setup();
    let t = 0;
    for (let i = 0; i < 80; i++) {
      t += 40;
      c.frame(t); // 25 fps
    }
    c.tick(t);
    expect(c.getState().frames?.fps).toBeLessThan(30);
    c.tick(t + SUSTAIN_DOWN_MS);
    expect(c.getState().mode).toBe('balanced');
  });
});

describe('switchedText: the toast says what changed', () => {
  const change: AutoChange = { from: 'full', to: 'balanced', at: 0, reasons: [] };
  it('names the performance setting in English and French', () => {
    expect(switchedText(change, 'en').title).toBe('Performance switched to balanced');
    expect(switchedText(change, 'fr').title).toBe('Performance\u00a0: passage au mode équilibré');
  });
});
