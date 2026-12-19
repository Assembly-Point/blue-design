/**
 * version.ts: reads the app's version file and decides whether a version is newer.
 *
 * Context: every Blue Design build writes a small version.json next to the app (the version, the build
 * time and optional release notes). The About screen shows it, and Update.tsx uses it to notice a
 * newer release while the user is still in the app.
 * What it implements: VersionInfo (the shape of that file), isNewer (compares dotted versions part by
 * part, numbers as numbers and text as text, so 1.10.0 is newer than 1.9.0), and fetchVersion
 * (downloads the file without the cache, and returns null on any failure instead of throwing).
 * Gotcha: a missing or broken version file is treated as "no information", never as an error.
 */
export interface VersionInfo {
  version: string;
  /** ISO build time */
  builtAt?: string;
  /** What is new, in English (the newest changelog lines). */
  notes?: string[];
  /** The same notes in French, entry for entry. */
  notesFr?: string[];
  changelogUrl?: string;
}

/**
 * Turns the parsed version.json into a VersionInfo. The build writes `{ sha, built, notes, notesFr }`
 * (no `version`), so the short commit stands in for the version and `built` for `builtAt`.
 * Returns null when the file names neither a version nor a commit.
 */
export function readVersionFile(raw: Record<string, unknown>): VersionInfo | null {
  const version =
    typeof raw.version === 'string' ? raw.version : typeof raw.sha === 'string' ? raw.sha : null;
  if (!version) return null;
  const builtAt =
    typeof raw.builtAt === 'string'
      ? raw.builtAt
      : typeof raw.built === 'string'
        ? raw.built
        : undefined;
  const textList = (value: unknown): string[] | undefined =>
    Array.isArray(value)
      ? value.filter((item): item is string => typeof item === 'string')
      : undefined;
  return {
    version,
    builtAt,
    notes: textList(raw.notes),
    notesFr: textList(raw.notesFr),
    changelogUrl: typeof raw.changelogUrl === 'string' ? raw.changelogUrl : undefined,
  };
}

/** True when `remote` is a newer dotted version than `local`. Non-numeric parts compare as strings. */
export function isNewer(remote: string, local: string): boolean {
  if (remote === local) return false;
  const a = remote.split(/[.+-]/);
  const b = local.split(/[.+-]/);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] ?? '0';
    const y = b[i] ?? '0';
    const nx = Number(x);
    const ny = Number(y);
    if (Number.isFinite(nx) && Number.isFinite(ny)) {
      if (nx !== ny) return nx > ny;
    } else if (x !== y) return x > y;
  }
  return false;
}

/** Fetches version.json bypassing caches. Returns null on any failure. */
export async function fetchVersion(
  url = 'version.json',
  fetcher: typeof fetch = fetch,
): Promise<VersionInfo | null> {
  try {
    const res = await fetcher(`${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return readVersionFile((await res.json()) as Record<string, unknown>);
  } catch {
    return null;
  }
}
