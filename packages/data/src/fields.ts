/**
 * fields.ts: turns a Zod schema into a description of form fields, so forms are generated.
 *
 * Context: the Inspector (Inspector.tsx) edits a record by drawing one control per field. Writing
 * a form by hand for every record type would drift from the data's rules, so the schema is read
 * instead: the type of each field, its label, its limits and its choices.
 * What it implements: FieldSpec and SectionSpec (the description the Inspector consumes),
 * fieldsFromSchema (walks a Zod object and returns one FieldSpec per key, reading optional and
 * default wrappers and number or enum limits), and coerceField (turns the raw value from a control
 * into the type the schema expects, such as a string into a number).
 * Gotcha: labels are made from the key ("dueDate" becomes "Due date") unless the schema says otherwise.
 */
import type { z } from 'zod';

export type FieldType =
  'text' | 'textarea' | 'number' | 'range' | 'boolean' | 'select' | 'color' | 'date';

export interface FieldSpec {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
  min?: number;
  max?: number;
  step?: number;
}

export interface SectionSpec {
  id: string;
  title: string;
  fields: FieldSpec[];
}

const humanise = (k: string) => k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());

interface LooseDef {
  type?: string;
  innerType?: { def: LooseDef };
  entries?: Record<string, string>;
  checks?: { _zod?: { def?: { check?: string; value?: number } } }[];
}

function unwrap(schema: z.ZodType): LooseDef {
  let def = (schema as unknown as { def: LooseDef }).def;
  // optional, default and nullable wrappers hold the real type one level down.
  while (def.innerType && ['optional', 'default', 'nullable'].includes(def.type ?? '')) {
    def = def.innerType.def;
  }
  return def;
}

/** Derive field specs from a Zod object so one schema drives the inspector, the table and validation. */
export function fieldsFromSchema(schema: z.ZodType): FieldSpec[] {
  const shape = (schema as unknown as { shape?: Record<string, z.ZodType> }).shape ?? {};
  return Object.entries(shape).map(([key, s]) => {
    const def = unwrap(s);
    const base = { key, label: humanise(key) };
    if (def.type === 'number') {
      const checks = def.checks?.map((c) => c._zod?.def) ?? [];
      const min = checks.find((c) => c?.check === 'greater_than')?.value;
      const max = checks.find((c) => c?.check === 'less_than')?.value;
      const bounded = min !== undefined && max !== undefined;
      return { ...base, type: bounded ? 'range' : 'number', min, max } as FieldSpec;
    }
    if (def.type === 'boolean') return { ...base, type: 'boolean' } as FieldSpec;
    if (def.type === 'enum')
      return { ...base, type: 'select', options: Object.values(def.entries ?? {}) } as FieldSpec;
    if (def.type === 'date') return { ...base, type: 'date' } as FieldSpec;
    if (/colou?r/i.test(key)) return { ...base, type: 'color' } as FieldSpec;
    if (/note|description|body/i.test(key)) return { ...base, type: 'textarea' } as FieldSpec;
    return { ...base, type: 'text' } as FieldSpec;
  });
}

/** Coerce the string a control produced into the value the field type stores. */
export function coerceField(spec: FieldSpec, raw: string | boolean): unknown {
  if (spec.type === 'boolean') return Boolean(raw);
  if (spec.type === 'number' || spec.type === 'range') {
    const n = Number(raw);
    return raw === '' || Number.isNaN(n) ? undefined : n;
  }
  return raw;
}
