import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AudioEngine } from './engine';
import { MicInput } from './mic';

const param = () => ({ value: 0, setTargetAtTime: vi.fn((_v: number) => {}) });
const node = (extra: object = {}) => {
  const n: Record<string, unknown> = {
    gain: param(),
    connect: vi.fn(() => n),
    disconnect: vi.fn(),
    ...extra,
  };
  return n;
};

function fake() {
  const gains: ReturnType<typeof node>[] = [];
  const ctx = {
    currentTime: 0,
    sampleRate: 8000,
    createMediaStreamSource: () => node(),
    createGain: () => {
      const g = node();
      gains.push(g);
      return g;
    },
    createAnalyser: () =>
      node({ fftSize: 0, getFloatTimeDomainData: (b: Float32Array) => b.fill(0.5) }),
    createConvolver: () => node({ buffer: null }),
    createBuffer: (_c: number, len: number) => ({ getChannelData: () => new Float32Array(len) }),
  };
  const master = node();
  const engine = { ensure: () => ctx, ctx, masterInput: () => master } as unknown as AudioEngine;
  return { engine, gains, master };
}

const track = { stop: vi.fn(), getSettings: () => ({ deviceId: 'mic1' }) };
const stream = { getTracks: () => [track], getAudioTracks: () => [track] };

afterEach(() => vi.unstubAllGlobals());

describe('MicInput', () => {
  it('stays silent to the master until the loopback is on, and meters either way', async () => {
    vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: async () => stream } });
    const { engine, gains } = fake();
    const mic = new MicInput(engine);
    await mic.start();
    expect(mic.getSnapshot().state).toBe('live');
    expect(mic.getSnapshot().deviceId).toBe('mic1');
    expect(mic.peak()).toBeCloseTo(0.5);
    // input, dry, wet are the three gains created for the mic
    const [input, dry, wet] = gains as [
      ReturnType<typeof node>,
      ReturnType<typeof node>,
      ReturnType<typeof node>,
    ];
    const last = (g: ReturnType<typeof node>) =>
      ((g.gain as ReturnType<typeof param>).setTargetAtTime.mock.calls.at(-1) ?? [])[0];
    expect(last(dry)).toBe(0);
    expect(last(wet)).toBe(0);
    mic.setMonitor(true);
    mic.setReverb(0.4);
    expect(last(dry)).toBe(1);
    expect(last(wet)).toBeCloseTo(0.6);
    mic.setLevel(5);
    expect(last(input)).toBe(2);
  });

  it('releases the device on stop and reports a refusal', async () => {
    vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: async () => stream } });
    const mic = new MicInput(fake().engine);
    await mic.start();
    mic.stop();
    expect(track.stop).toHaveBeenCalled();
    expect(mic.getSnapshot().state).toBe('idle');
    expect(mic.peak()).toBe(0);

    vi.stubGlobal('navigator', {
      mediaDevices: { getUserMedia: async () => Promise.reject(new Error('Permission denied')) },
    });
    await mic.start();
    expect(mic.getSnapshot()).toMatchObject({ state: 'error', error: 'Permission denied' });
  });
});
