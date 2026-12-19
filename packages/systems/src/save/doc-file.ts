/**
 * doc-file.ts: one versioned file format per app, so a saved document opens again years later.
 *
 * Context: ported from Chess (src/setup/ceFile.ts, the ".ce.json" file). A document saved to disk is
 * an envelope { format, version, savedAt, app, data }: `format` says whose file it is, `version` lets
 * a newer app upgrade an older file step by step, and a file from a newer app is refused with a clear
 * reason instead of being half read.
 * What it implements: defineDocFormat(spec) returns serialize(data), parse(text) and fileName(base).
 * parse never throws: it answers ok with the data, or a reason code the app turns into its own text
 * (not-json, not-ours, too-new, invalid), so every message is translated by the app.
 * Gotcha: migrations run from the file's version up to the current one, one step at a time, so each
 * step only knows about its neighbour. Keep old steps forever; deleting one strands old files.
 */

export type DocParseFailure = 'not-json' | 'not-ours' | 'too-new' | 'invalid';

export type DocParseResult<T> =
  | { ok: true; data: T; version: number; savedAt?: number; upgraded: boolean }
  | { ok: false; reason: DocParseFailure; version?: number };

export interface DocFormatSpec<T> {
  /** Stable id written in every file, for example "chess-experience" or "folding-card". */
  format: string;
  /** The version this app writes. Raise it when the data shape changes, and add a migration. */
  version: number;
  /** File extension with the dot, for example ".ce.json". Double extensions keep the OS opening it as JSON. */
  extension: string;
  /** Checks the data after migrations; return null when it is not usable. */
  validate: (data: unknown) => T | null;
  /** Upgrade steps keyed by the version they upgrade FROM: { 1: (v1Data) => v2Data }. */
  migrations?: Record<number, (data: unknown) => unknown>;
  /** Reads files saved before the envelope existed (a bare export). Return null when it is not one. */
  legacy?: (json: unknown) => T | null;
  /** Written in the file so a person can see which app made it. */
  appName?: string;
}

export interface DocFormat<T> {
  readonly spec: DocFormatSpec<T>;
  serialize(data: T, savedAt?: number): string;
  parse(text: string): DocParseResult<T>;
  /** The base name with this format's extension, without doubling it. */
  fileName(base: string): string;
  /** The value for an <input accept> or a file picker: the extension and JSON. */
  accept: string;
}

interface Envelope {
  format: string;
  version: number;
  savedAt?: number;
  app?: string;
  data: unknown;
}

function isEnvelope(json: unknown): json is Envelope {
  return typeof json === 'object' && json !== null && 'format' in json && 'data' in json;
}

export function defineDocFormat<T>(spec: DocFormatSpec<T>): DocFormat<T> {
  const extensionPattern = new RegExp(
    `(${spec.extension.replace(/[.*+?^${}()|[\]\\]/g, (character) => `\\${character}`)}|\\.json)$`,
    'i',
  );

  return {
    spec,
    accept: `${spec.extension},.json,application/json`,

    serialize(data, savedAt = Date.now()) {
      const envelope: Envelope = {
        format: spec.format,
        version: spec.version,
        savedAt,
        app: spec.appName,
        data,
      };
      // Indented, so a person (or a diff tool) can read the file.
      return `${JSON.stringify(envelope, null, 2)}\n`;
    },

    parse(text) {
      let json: unknown;
      try {
        json = JSON.parse(text);
      } catch {
        return { ok: false, reason: 'not-json' };
      }

      if (!isEnvelope(json)) {
        const legacyData = spec.legacy?.(json) ?? null;
        return legacyData === null
          ? { ok: false, reason: 'not-ours' }
          : { ok: true, data: legacyData, version: 0, upgraded: true };
      }
      if (json.format !== spec.format) return { ok: false, reason: 'not-ours' };
      if (!Number.isInteger(json.version) || json.version < 1) {
        return { ok: false, reason: 'invalid' };
      }
      if (json.version > spec.version) {
        return { ok: false, reason: 'too-new', version: json.version };
      }

      // Walk the file up to the current version, one step at a time.
      let data = json.data;
      for (let step = json.version; step < spec.version; step += 1) {
        const migrate = spec.migrations?.[step];
        if (!migrate) return { ok: false, reason: 'invalid', version: json.version };
        data = migrate(data);
      }
      const valid = spec.validate(data);
      if (valid === null) return { ok: false, reason: 'invalid', version: json.version };
      return {
        ok: true,
        data: valid,
        version: json.version,
        savedAt: json.savedAt,
        upgraded: json.version !== spec.version,
      };
    },

    fileName(base) {
      const clean = base.trim().replace(extensionPattern, '') || spec.format;
      return `${clean}${spec.extension}`;
    },
  };
}
