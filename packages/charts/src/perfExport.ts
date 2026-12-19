/**
 * perfExport.ts: turns a performance recording into something to share: a Chrome trace or a text report.
 *
 * Context: ported from Chess (src/ui/perfPanel.ts toTrace and its save button). A trace opens in
 * chrome://tracing, Perfetto (ui.perfetto.dev) or the Performance tab of DevTools, where a developer
 * zooms and searches far beyond what an in-app panel can. A short text report is what a person pastes
 * into a bug report or an AI chat.
 * What it implements: toChromeTrace(frames) writes the Trace Event Format (one "X", complete, event
 * per frame and per span, times in microseconds). perfReport(summary, extra) writes a plain report.
 * watchLongTasks(onCount) counts main-thread tasks over 50 ms with PerformanceObserver.
 * Gotcha: frame timestamps are frame END times, so a frame's start is t - ms; spans are relative to
 * that start. Long-task observing exists in Chromium only; elsewhere watchLongTasks reports nothing
 * and says so by returning supported: false, so the panel hides the number instead of showing 0.
 */
import type { FrameRecord, PerfSummary } from './perf';

interface TraceEvent {
  name: string;
  cat: string;
  ph: 'X';
  /** Start in microseconds. */
  ts: number;
  /** Duration in microseconds. */
  dur: number;
  pid: number;
  tid: number;
  args?: Record<string, unknown>;
}

const microseconds = (milliseconds: number) => Math.round(milliseconds * 1000);

/** The frames as a Chrome trace (JSON object format), ready to save as a .json file. */
export function toChromeTrace(frames: FrameRecord[], appName = 'app'): string {
  const traceEvents: TraceEvent[] = [];
  frames.forEach((frame, index) => {
    const frameStart = frame.t - frame.ms;
    traceEvents.push({
      name: `Frame ${index + 1}`,
      cat: 'frame',
      ph: 'X',
      ts: microseconds(frameStart),
      dur: microseconds(frame.ms),
      pid: 1,
      tid: 1,
      args: { ms: Number(frame.ms.toFixed(3)) },
    });
    for (const span of frame.spans) {
      traceEvents.push({
        name: span.name,
        cat: 'span',
        ph: 'X',
        ts: microseconds(frameStart + span.start),
        dur: microseconds(span.dur),
        pid: 1,
        tid: 1,
      });
    }
  });
  return JSON.stringify({
    traceEvents,
    displayTimeUnit: 'ms',
    metadata: { app: appName, frames: frames.length },
  });
}

export interface ReportExtra {
  app?: string;
  /** Current quality rung, if the app has one. */
  quality?: string;
  /** Main-thread tasks over 50 ms during the recording. */
  longTasks?: number;
  /** navigator.userAgent, device memory and so on; the caller decides what to include. */
  device?: string;
  /** The slowest spans, from selfTimes. */
  slowest?: Array<{ name: string; ms: number }>;
}

/** A plain-text report. English on purpose: it is pasted into issues and AI chats, not shown as UI. */
export function perfReport(summary: PerfSummary, extra: ReportExtra = {}): string {
  const lines = [
    `Performance report${extra.app ? ` for ${extra.app}` : ''}`,
    `Frames: ${summary.frames}`,
    `FPS: ${summary.fps.toFixed(1)}`,
    `Frame time: average ${summary.avgMs.toFixed(1)} ms, p95 ${summary.p95Ms.toFixed(1)} ms, worst ${summary.worstMs.toFixed(1)} ms`,
    `Frames over the 60 fps budget: ${(summary.overBudget * 100).toFixed(0)}%`,
  ];
  if (extra.longTasks !== undefined) lines.push(`Long tasks (over 50 ms): ${extra.longTasks}`);
  if (extra.quality) lines.push(`Quality: ${extra.quality}`);
  if (extra.slowest?.length) {
    lines.push('Slowest spans in the selected frame:');
    for (const span of extra.slowest.slice(0, 8)) {
      lines.push(`  ${span.name}: ${span.ms.toFixed(2)} ms`);
    }
  }
  if (extra.device) lines.push(`Device: ${extra.device}`);
  return lines.join('\n');
}

/**
 * Counts long tasks (main-thread work over 50 ms, the threshold where input feels late).
 * Returns stop() and whether this browser reports them at all.
 */
export function watchLongTasks(onCount: (count: number) => void): {
  stop: () => void;
  supported: boolean;
} {
  const supported =
    typeof PerformanceObserver !== 'undefined' &&
    (PerformanceObserver.supportedEntryTypes ?? []).includes('longtask');
  if (!supported) return { stop: () => {}, supported: false };
  let count = 0;
  const observer = new PerformanceObserver((list) => {
    count += list.getEntries().length;
    onCount(count);
  });
  observer.observe({ type: 'longtask', buffered: true });
  return { stop: () => observer.disconnect(), supported: true };
}
