import { type ReactNode, useEffect, useState } from 'react';
import { BatteryLeaf } from './BatteryLeaf';
import { useAdaptive } from './hooks';
import { currentLang, MSG, modeName, t } from './messages';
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
        className="apds-econ"
        aria-expanded={onOpen ? undefined : open}
        aria-label={t(MSG.badge, lang)}
        onClick={() => (onOpen ? onOpen() : setOpen((o) => !o))}
      >
        <BatteryLeaf size={18} />
        <span>{modeName('economy', lang)}</span>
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
        className="apds-econ apds-econ--icon"
        aria-pressed={on}
        aria-expanded={onOpen ? undefined : open}
        aria-label={t(MSG.open, lang)}
        title={t(MSG.open, lang)}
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
    <div className="apds-adp__pop">
      <AdaptivePerformancePanel />
    </div>
  );
}
