/**
 * EconomyBadge.tsx: the always-visible badge that tells the user economy mode is on
 * Adaptive performance quietly lowers effects (blur, shadows, 3D, polling) when a device struggles.
 * The user must always be able to see that it happened and get to the controls, so this file provides the badge.
 * EconomyBadge is a small status chip shown while the page runs in economy mode, and it calls onOpen when clicked.
 * EconomyButton is the same idea as a button, for toolbars where a chip would be too loud.
 * Both read the live mode through the useAdaptive hook, so they update the moment the controller changes mode.
 * Keep the badge text and icon consistent with BatteryLeaf, which is the single source of the economy icon.
 */

import { type ReactNode, useEffect, useState } from 'react';
import { BatteryLeaf } from './BatteryLeaf';
import { currentLang, msg } from './catalog';
import { useAdaptive } from './hooks';
import { AdaptivePerformancePanel } from './Panel';

/** Shows only while economy is active. Click opens the panel. */
export function EconomyBadge({ onOpen }: { onOpen?: () => void }) {
  const s = useAdaptive();
  const [open, setOpen] = useState(false);
  const lang = currentLang();
  if (s.mode !== 'economy') return null;
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        className="blue-design-econ"
        aria-expanded={onOpen ? undefined : open}
        aria-label={msg('Adaptive.Badge.Label', lang)}
        onClick={() => (onOpen ? onOpen() : setOpen((o) => !o))}
      >
        <BatteryLeaf size={18} />
        <span>{msg('Adaptive.Badge.Economy.Title', lang)}</span>
      </button>
      {open && !onOpen && <Pop onClose={() => setOpen(false)} />}
    </span>
  );
}

/** Top bar icon button: always there, tinted while economy is on. Opens the panel in a popover. */
export function EconomyButton({ onOpen }: { onOpen?: () => void }) {
  const s = useAdaptive();
  const [open, setOpen] = useState(false);
  const lang = currentLang();
  const on = s.mode === 'economy';
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        className="blue-design-econ blue-design-econ--icon"
        aria-pressed={on}
        aria-expanded={onOpen ? undefined : open}
        aria-label={msg('Adaptive.Button.Open.Label', lang)}
        title={msg('Adaptive.Button.Open.Label', lang)}
        onClick={() => (onOpen ? onOpen() : setOpen((o) => !o))}
      >
        <BatteryLeaf size={20} />
      </button>
      {open && !onOpen && <Pop onClose={() => setOpen(false)} />}
    </span>
  );
}

function Pop({ onClose }: { onClose: () => void }): ReactNode {
  useEffect(() => {
    const on = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', on);
    return () => document.removeEventListener('keydown', on);
  }, [onClose]);
  return (
    <div className="blue-design-adp__pop">
      <AdaptivePerformancePanel />
    </div>
  );
}
