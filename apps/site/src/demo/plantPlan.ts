/**
 * plantPlan.ts: the rules of the "Plant a new field" wizard, kept apart from the screens so they can be tested.
 *
 * Where it lives: apps/site/src/demo. WizardDemo.tsx asks it to check the soil pH and to work out the plan.
 * Problem: a wizard that accepts anything is a form, not a tool. Blueberries need acid soil, and a plan
 * with a wrong pH wastes a season, so the soil step must refuse a bad reading and say what to do.
 * What it gives you: checkPh (parses "4,8" or "4.8" and judges it), planField (bushes, hectares, yield
 * and cost for a layout) and the constants they use.
 * Gotcha: every number is an estimate for planning (yield at maturity, year 4). The summary says so.
 * Yield per bush comes from VARIETIES in farm/domain.ts, never retyped here.
 */
import { VARIETIES } from '../farm/domain';

export const ROW_LENGTH_M = 120;
export const ROW_SPACING_M = 3;
export const PH_MIN = 4;
export const PH_MAX = 5.5;
export const PLANT_COST_CAD = 12;

export interface Layout {
  rows: number;
  spacingM: number;
}
export const DEFAULT_LAYOUT: Layout = { rows: 8, spacingM: 1.2 };

export type Irrigation = 'drip' | 'sprinkler' | 'rain';
export const IRRIGATIONS: Irrigation[] = ['drip', 'sprinkler', 'rain'];

/** Setup cost per row, in Canadian dollars. */
const IRRIGATION_COST_PER_ROW: Record<Irrigation, number> = { drip: 900, sprinkler: 600, rain: 0 };
/** Share of the full yield kept with each system: relying on rain alone costs fruit in a dry July. */
const IRRIGATION_YIELD: Record<Irrigation, number> = { drip: 1, sprinkler: 0.95, rain: 0.8 };

export type PhCheck =
  | { ok: true; value: number }
  | { ok: false; reason: 'empty' | 'invalid' | 'acid' | 'alkaline'; value?: number };

/** Reads a typed pH reading and judges it against the 4.0 to 5.5 range blueberries need. */
export function checkPh(text: unknown): PhCheck {
  const raw = typeof text === 'string' ? text.trim().replace(',', '.') : '';
  if (raw === '') return { ok: false, reason: 'empty' };
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0 || value > 14) return { ok: false, reason: 'invalid' };
  if (value < PH_MIN) return { ok: false, reason: 'acid', value };
  if (value > PH_MAX) return { ok: false, reason: 'alkaline', value };
  return { ok: true, value };
}

export interface FieldPlan {
  bushes: number;
  hectares: number;
  /** Kilograms per season once the bushes are mature. */
  yieldKg: number;
  costCad: number;
}

/** The plan for a layout, a variety and an irrigation system. An unknown variety plans zero yield. */
export function planField(input: {
  varietyId: string;
  layout: Layout;
  irrigation: Irrigation;
}): FieldPlan {
  const { varietyId, layout, irrigation } = input;
  const perRow = Math.floor(ROW_LENGTH_M / layout.spacingM);
  const bushes = layout.rows * perRow;
  const perBush = VARIETIES.find((v) => v.id === varietyId)?.yieldKg ?? 0;
  return {
    bushes,
    hectares: Math.round(((layout.rows * ROW_SPACING_M * ROW_LENGTH_M) / 10000) * 100) / 100,
    yieldKg: Math.round(bushes * perBush * IRRIGATION_YIELD[irrigation]),
    costCad: bushes * PLANT_COST_CAD + layout.rows * IRRIGATION_COST_PER_ROW[irrigation],
  };
}
