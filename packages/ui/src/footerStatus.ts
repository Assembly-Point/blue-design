export type Lang = 'en' | 'fr';
export type StatusLevel = 'ok' | 'degraded' | 'down' | 'offline' | 'checking';

/** What the health endpoint answers: `ok` plus any boolean part (db, kv...). */
export interface HealthReply {
  ok?: boolean;
  [part: string]: unknown;
}

export interface StatusResult {
  level: StatusLevel;
  /** Boolean parts reported by the endpoint, e.g. { db: true, kv: false }. */
  parts: Record<string, boolean>;
  checkedAt: number | null;
}

/** Turns a health reply (or a failure) into a status. `online` comes from navigator.onLine. */
export function toStatus(
  reply: HealthReply | null,
  online: boolean,
  checkedAt: number | null,
): StatusResult {
  if (!online) return { level: 'offline', parts: {}, checkedAt };
  if (!reply) return { level: checkedAt === null ? 'checking' : 'down', parts: {}, checkedAt };
  const parts: Record<string, boolean> = {};
  for (const [key, value] of Object.entries(reply)) {
    if (key !== 'ok' && typeof value === 'boolean') parts[key] = value;
  }
  const allParts = Object.values(parts).every(Boolean);
  const level: StatusLevel = reply.ok === false ? 'degraded' : allParts ? 'ok' : 'degraded';
  return { level, parts, checkedAt };
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 86_400_000],
  ['month', 30 * 86_400_000],
  ['week', 7 * 86_400_000],
  ['day', 86_400_000],
  ['hour', 3_600_000],
  ['minute', 60_000],
];

/** '3 hours ago', 'il y a 2 jours', 'just now'. `now` is injectable for tests. Empty for bad input. */
export function relativeTime(iso: string | number, now: number, lang: Lang): string {
  const then = typeof iso === 'number' ? iso : Date.parse(iso);
  if (Number.isNaN(then)) return '';
  const diff = now - then;
  if (diff < 60_000) return lang === 'fr' ? 'à l’instant' : 'just now';
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  for (const [unit, ms] of UNITS) {
    if (diff >= ms) return rtf.format(-Math.floor(diff / ms), unit);
  }
  return lang === 'fr' ? 'à l’instant' : 'just now';
}
