/**
 * useShortcutSync.ts: runs the shortcut sync at app start and after every shortcut change.
 *
 * Where it lives: apps/site/src, mounted once by main.tsx (ShortcutSyncMount). Nothing else calls it.
 * What it does: when the account is signed in (useMe reports signedIn: true), it
 * syncs the live profile's bindings with the account. It runs again when the bindings or the
 * profile name change. A pull from another device is applied here, and it does not count as a
 * local change.
 * Gotcha: signed out, the sync is skipped entirely, so no request is sent to the account API.
 */
import { DEFAULT_BASE, useMe } from '@blue-design/system-client';
import { useEffect } from 'react';
import { profileIdOf, useProfileData } from './demo/profileStore';
import { applyStoredBindings, getStoredBindings, useShortcuts } from './shortcutStore';
import { isSignedInMe, syncShortcuts } from './shortcutSync';

async function runSync(profileId: string, isCancelled: () => boolean): Promise<void> {
  const result = await syncShortcuts(profileId, getStoredBindings(), {
    fetch: (input, init) => fetch(input, init),
    base: DEFAULT_BASE,
  });
  if (isCancelled()) return;
  if (result.status === 'pulled' && result.bindings) applyStoredBindings(result.bindings);
}

export function useShortcutSync(): void {
  const signedIn = isSignedInMe(useMe().data);
  const profile = useProfileData();
  const bindings = useShortcuts();
  const id = profileIdOf(profile.profile.name);

  // biome-ignore lint/correctness/useExhaustiveDependencies: bindings is the trigger, not a value read
  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    void runSync(id, () => cancelled);
    return () => {
      cancelled = true;
    };
    // bindings is a dependency on purpose: every change re-runs the sync.
  }, [signedIn, id, bindings]);
}

/** Renders nothing; exists so main.tsx can start the sync inside the query provider. */
export function ShortcutSyncMount(): null {
  useShortcutSync();
  return null;
}
