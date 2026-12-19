/**
 * pickFiles.ts: what a file field keeps after the person picks files, and why it refuses others.
 *
 * Where it lives: packages/ui/src/files, used by FileInput. Pure functions, tested without a DOM.
 *
 * What it gives you: pickFiles() merges a new pick into the current list (or replaces it in
 * single-file mode), drops duplicates, and splits out the files refused for their type, their size or
 * the count limit. formatFileSize() prints a size in the reader's language (12 kB, 12 ko).
 */
import { type Accept, type FileLike, matchesAccept } from './accept';

export type PickRejectReason = 'type' | 'size' | 'count';

export interface PickRejection<F> {
  file: F;
  reason: PickRejectReason;
}

export interface PickOptions {
  accept?: Accept;
  multiple?: boolean;
  /** Largest file in bytes. */
  maxSize?: number;
  /** Most files kept in multiple mode. */
  maxFiles?: number;
}

export interface PickResult<F> {
  files: F[];
  rejected: PickRejection<F>[];
}

type Sized = FileLike & { size: number; lastModified?: number };

const sameFile = (a: Sized, b: Sized) =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

/** Merges picked into current, keeping order: current files first, then the new ones. */
export function pickFiles<F extends Sized>(
  current: readonly F[],
  picked: readonly F[],
  { accept, multiple = false, maxSize, maxFiles }: PickOptions = {},
): PickResult<F> {
  const rejected: PickRejection<F>[] = [];
  const ok: F[] = [];
  for (const file of picked) {
    if (!matchesAccept(file, accept)) rejected.push({ file, reason: 'type' });
    else if (maxSize !== undefined && file.size > maxSize) rejected.push({ file, reason: 'size' });
    else ok.push(file);
  }
  if (!multiple) {
    // Single mode: the newest good pick replaces the old file; extra picks are refused by count.
    if (ok.length === 0) return { files: [...current], rejected };
    const [first, ...extra] = ok;
    for (const file of extra) rejected.push({ file, reason: 'count' });
    return { files: [first as F], rejected };
  }
  const files = [...current];
  for (const file of ok) {
    if (files.some((f) => sameFile(f, file))) continue;
    if (maxFiles !== undefined && files.length >= maxFiles) {
      rejected.push({ file, reason: 'count' });
      continue;
    }
    files.push(file);
  }
  return { files, rejected };
}

const UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte'] as const;

/** A short size like "12 kB" (en) or "12 ko" (fr). Uses 1000-based units, as file managers do. */
export function formatFileSize(bytes: number, locale?: string): string {
  let v = Math.max(0, bytes);
  let i = 0;
  while (v >= 1000 && i < UNITS.length - 1) {
    v /= 1000;
    i++;
  }
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: UNITS[i],
    unitDisplay: 'short',
    maximumFractionDigits: i === 0 || v >= 10 ? 0 : 1,
  }).format(v);
}
