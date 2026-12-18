/**
 * clipboard.ts: copying text to the clipboard, the same way in every app.
 *
 * Where it lives: packages/ui. Any "Copy" button (a link, a code block, an id) imports it
 * from @blue-design/ui, so the fallback logic is written once.
 *
 * What it gives you: copyText(text) resolves true or false. It uses the async Clipboard API
 * first, and falls back to a hidden textarea and execCommand('copy') in insecure contexts or
 * older webviews, where the async API is missing or denied. useCopy() wraps it in a hook
 * with a copied or failed state that resets after 1.8 seconds, so the button can show a tick.
 *
 * Worth knowing: copyText never throws. Always check the boolean it returns and tell the
 * person when it failed.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

/** Copy text to the clipboard. Resolves true on success, false when denied or unavailable. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // denied or insecure context: try the legacy path below
  }
  return legacyCopy(text);
}

/** execCommand fallback for insecure contexts and older webviews. */
function legacyCopy(text: string): boolean {
  if (typeof document === 'undefined') return false;
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  document.body.appendChild(area);
  area.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    area.remove();
  }
}

export type CopyState = 'idle' | 'copied' | 'failed';

/**
 * `copy(text)` plus a `state` that returns to 'idle' after `resetMs`, for a button label or
 * icon swap. The timer is cleared on unmount.
 */
export function useCopy(resetMs = 1800) {
  const [state, setState] = useState<CopyState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = useCallback(
    async (text: string) => {
      const ok = await copyText(text);
      setState(ok ? 'copied' : 'failed');
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setState('idle'), resetMs);
      return ok;
    },
    [resetMs],
  );
  return { copy, state, copied: state === 'copied' };
}
