export interface StepDef {
  id: string;
  title: string;
  body?: string;
}

/** `?step=<id>` or a 1-based number; anything unknown falls back to the first step. */
export function readStep(search: string, ids: string[]): number {
  const raw = new URLSearchParams(search).get('step');
  if (!raw) return 0;
  const byId = ids.indexOf(raw);
  if (byId >= 0) return byId;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 && n <= ids.length ? n - 1 : 0;
}

export function withStep(search: string, id: string | null): string {
  const p = new URLSearchParams(search);
  if (id) p.set('step', id);
  else p.delete('step');
  const s = p.toString();
  return s ? `?${s}` : '';
}

export const clampStep = (i: number, count: number) => Math.max(0, Math.min(count - 1, i));

export type DotState = 'done' | 'current' | 'todo';
export const dotState = (i: number, current: number): DotState =>
  i < current ? 'done' : i === current ? 'current' : 'todo';
