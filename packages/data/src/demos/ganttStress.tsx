/**
 * ganttStress.tsx: a 500-task Gantt, for the row window and the stress proof.
 *
 * Context: the Gantt draws one row per task. A real schedule (an orchard season, a plant plan) can
 * hold hundreds of tasks, and the chart must stay quick to scroll and keyboard-navigate.
 * What it does: builds 500 tasks in 10 sections, with some subtasks and stages, from a seeded
 * generator, so every run and every screenshot shows the same chart.
 * Gotcha: the seed is fixed. Changing it changes the proof screenshots.
 */

import { Gantt } from '../Gantt';
import type { GanttTask } from '../gantt-model';

export const GANTT_STRESS_COUNT = 500;
const SECTIONS = 10;

/** Mulberry32, so the tasks never depend on Math.random. */
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Day 0 is 2026-11-18, so starts land in the weeks around today (2026-12-18) and bars show in the default view. */
function isoPlus(days: number): string {
  const d = new Date(Date.UTC(2026, 10, 18 + days));
  return d.toISOString().slice(0, 10);
}

/** The 500-task schedule: ten sections, one subtask in every fifth task, progress and tones varied. */
export function ganttStressTasks(count = GANTT_STRESS_COUNT): GanttTask[] {
  const rand = seeded(7);
  const tones = ['acc', 'ok', 'warn', 'bad'] as const;
  const out: GanttTask[] = [];
  for (let i = 0; i < count; i++) {
    const start = 16 + Math.floor(rand() * 28);
    const length = 1 + Math.floor(rand() * 21);
    const id = `t${i}`;
    const section = `Secteur ${String.fromCharCode(65 + (i % SECTIONS))}`;
    out.push({
      id,
      title: `Tâche ${i + 1}`,
      start: isoPlus(start),
      end: isoPlus(start + length - 1),
      progress: Math.round(rand() * 4) / 4,
      tone: tones[Math.floor(rand() * tones.length)],
      section,
      parent: i > 0 && i % 5 === 0 ? `t${i - 1}` : undefined,
    });
  }
  return out;
}

export function GanttStressDemo() {
  return <Gantt tasks={ganttStressTasks()} />;
}
