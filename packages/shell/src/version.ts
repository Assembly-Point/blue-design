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
  notes?: string[];
  changelogUrl?: string;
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
    const j = (await res.json()) as Partial<VersionInfo>;
    return typeof j.version === 'string' ? (j as VersionInfo) : null;
  } catch {
    return null;
  }
}
