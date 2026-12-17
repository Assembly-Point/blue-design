/**
 * incidents.ts: turns a service's recorded samples into a list of outages (incidents).
 *
 * Where it lives: worker/src/lib/system, used by buildReport in status.ts.
 * Problem: the status history is a list of 5-minute samples, which nobody can read as "what broke and when".
 * What it does: groups consecutive warn or down samples into one incident, with its start, its end
 * (the last bad sample) and its worst state. Ok and unknown samples close an incident.
 * Gotcha: samples must be sorted oldest first. An incident still open at the end of the window ends at its last sample.
 */
import type { ServiceStateValue } from './status';

export interface Incident {
  start: number;
  end: number;
  state: 'warn' | 'down';
}

export function incidentsOf(samples: { state: ServiceStateValue; ts: number }[]): Incident[] {
  const out: Incident[] = [];
  let open: Incident | null = null;
  for (const s of samples) {
    if (s.state === 'warn' || s.state === 'down') {
      if (open) {
        open.end = s.ts;
        if (s.state === 'down') open.state = 'down';
      } else {
        open = { start: s.ts, end: s.ts, state: s.state };
      }
    } else if (open) {
      out.push(open);
      open = null;
    }
  }
  if (open) out.push(open);
  return out.reverse();
}
