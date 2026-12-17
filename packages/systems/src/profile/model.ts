import { z } from 'zod';
import type { KeyValueStore } from '../save/adapters';

export const preferencesSchema = z.object({
  language: z.enum(['fr', 'en']).default('fr'),
  theme: z.enum(['system', 'light', 'dark']).default('system'),
  density: z.enum(['comfortable', 'compact']).default('comfortable'),
  reduceMotion: z.boolean().default(false),
  notifications: z.boolean().default(true),
});
export type Preferences = z.infer<typeof preferencesSchema>;

export const profileSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().email().optional(),
  /** Hex colour behind the initials. */
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default('#2f81f7'),
});
export type Profile = z.infer<typeof profileSchema>;

export const defaultPreferences: Preferences = preferencesSchema.parse({});

/** Bad or old stored data never throws: invalid fields fall back to defaults one by one. */
export function parsePreferences(raw: unknown): Preferences {
  const base = typeof raw === 'object' && raw ? (raw as Record<string, unknown>) : {};
  const out: Record<string, unknown> = {};
  for (const [k, schema] of Object.entries(preferencesSchema.shape)) {
    const r = schema.safeParse(base[k]);
    out[k] = r.success ? r.data : (defaultPreferences as Record<string, unknown>)[k];
  }
  return out as Preferences;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0] as string;
  const last = parts.length > 1 ? (parts[parts.length - 1] as string) : '';
  return (
    Array.from(first).slice(0, 1).join('') + Array.from(last).slice(0, 1).join('')
  ).toUpperCase();
}

export interface ProfileData {
  profile: Profile;
  preferences: Preferences;
}

const KEY = 'apds:profile';

export function loadProfile(store: KeyValueStore, fallback: Profile): ProfileData {
  try {
    const raw = JSON.parse(store.getItem(KEY) ?? 'null') as {
      profile?: unknown;
      preferences?: unknown;
    } | null;
    const p = profileSchema.safeParse(raw?.profile);
    return {
      profile: p.success ? p.data : fallback,
      preferences: parsePreferences(raw?.preferences),
    };
  } catch {
    return { profile: fallback, preferences: defaultPreferences };
  }
}

export function saveProfile(store: KeyValueStore, data: ProfileData): void {
  store.setItem(KEY, JSON.stringify(data));
}

/** Pure update: invalid profile edits are rejected and the old value is kept. */
export function updateProfile(
  data: ProfileData,
  patch: Partial<Profile>,
): { data: ProfileData; ok: boolean } {
  const next = profileSchema.safeParse({ ...data.profile, ...patch });
  return next.success ? { data: { ...data, profile: next.data }, ok: true } : { data, ok: false };
}
export function updatePreferences(data: ProfileData, patch: Partial<Preferences>): ProfileData {
  return { ...data, preferences: parsePreferences({ ...data.preferences, ...patch }) };
}
/** Reset of the profile section: preferences go back to defaults, the name and colour are kept. */
export function resetPreferences(data: ProfileData): ProfileData {
  return { ...data, preferences: { ...defaultPreferences } };
}
