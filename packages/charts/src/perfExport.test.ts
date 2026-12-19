import { describe, expect, it } from 'vitest';
import { summarize } from './perf';
import { perfReport, toChromeTrace, watchLongTasks } from './perfExport';

const frames = [
  {
    t: 116.7,
    ms: 16.7,
    spans: [
      { name: 'update', start: 0, dur: 6, depth: 0 },
      { name: 'physics', start: 1, dur: 4, depth: 1 },
    ],
  },
  { t: 166.7, ms: 50, spans: [{ name: 'render', start: 2, dur: 45, depth: 0 }] },
];

describe('toChromeTrace', () => {
  it('writes one complete event per frame and span, in microseconds from the frame start', () => {
    const trace = JSON.parse(toChromeTrace(frames, 'Chess'));
    expect(trace.traceEvents).toHaveLength(5);
    const physics = trace.traceEvents.find((event: { name: string }) => event.name === 'physics');
    expect(physics).toMatchObject({ ph: 'X', ts: 101_000, dur: 4000 });
    expect(trace.metadata).toEqual({ app: 'Chess', frames: 2 });
  });
});

describe('perfReport', () => {
  it('lists the numbers a bug report needs', () => {
    const text = perfReport(summarize(frames), {
      app: 'Chess',
      longTasks: 3,
      quality: 'medium',
      slowest: [{ name: 'render', ms: 45 }],
    });
    expect(text).toContain('Performance report for Chess');
    expect(text).toContain('worst 50.0 ms');
    expect(text).toContain('Frames over the 60 fps budget: 50%');
    expect(text).toContain('Long tasks (over 50 ms): 3');
    expect(text).toContain('  render: 45.00 ms');
  });
});

describe('watchLongTasks', () => {
  it('says when the browser cannot count long tasks', () => {
    // Node has PerformanceObserver but no "longtask" entry type.
    expect(watchLongTasks(() => {}).supported).toBe(false);
  });
});
