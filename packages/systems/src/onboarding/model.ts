/**
 * model.ts: the pure rules of the onboarding tour (which step is shown, how the URL names it, dot states)
 *
 * Context: the tour is a short list of steps (welcome, pick a look, done). The current step must be
 * visible in the URL, so a link can open the same step, and the dots that show progress must agree
 * with the step the person is on. These rules are pure functions, kept apart from the screens.
 * What it implements: StepDef is one step (id, title and an optional body). readStep() reads ?step=
 * from the URL, accepting an id or a 1-based number, and falls back to the first step when the value is
 * unknown. withStep() writes or removes that value and keeps the other parameters. clampStep() keeps an
 * index inside the list. dotState() says whether a dot is done, current or still to do.
 * Gotcha: an unknown step in the URL never breaks the tour, it simply opens the first step.
 */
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
