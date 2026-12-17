/**
 * Toolbar.tsx: the top bar of Vetos, with the view switch, filters, language and theme, and the save status.
 *
 * Where it lives: apps/vetos/src, above the views in App.tsx.
 * Problem: a reviewer must switch views, filter the variants and check that their decisions are
 * saved, all without losing their place.
 * What it does: draws the view tabs, the frame and theme controls, the language switch, and
 * SyncBadge, which shows whether the decisions are pending, saving, saved or offline (from store.ts).
 * Gotcha: each control writes to the URL, not to local state, so the toolbar always matches a link.
 */
import { Button } from '@apds/ui';
import {
  Cloud,
  CloudOff,
  Filter,
  Languages,
  Layers,
  LoaderCircle,
  LogIn,
  Monitor,
  Moon,
  Palette,
  RefreshCw,
  Smartphone,
  Sun,
  SunMoon,
  Tablet,
  ZoomIn,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { type MessageKey, t } from './i18n';
import type { SyncState } from './store';
import { type Frame, SCALES, SKINS, type UrlState } from './url';

function Seg<T extends string | number>({
  label,
  icon,
  value,
  options,
  onChange,
}: {
  label: string;
  icon: ReactNode;
  value: T;
  options: { value: T; text: string; icon?: ReactNode }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="v-seg v-fieldset">
      <legend className="v-sr">{label}</legend>
      <span className="v-seg-icon" aria-hidden="true">
        {icon}
      </span>
      {options.map((o) => (
        <Button
          key={o.value}
          className="v-chip"
          icon={o.icon}
          aria-pressed={o.value === value}
          title={o.text}
          onClick={() => onChange(o.value)}
        >
          {o.text}
        </Button>
      ))}
    </fieldset>
  );
}

const SYNC_ICON: Record<SyncState, ReactNode> = {
  idle: <Cloud size={16} aria-hidden="true" />,
  saved: <Cloud size={16} aria-hidden="true" />,
  pending: <RefreshCw size={16} aria-hidden="true" />,
  saving: <LoaderCircle size={16} aria-hidden="true" className="v-spin" />,
  offline: <CloudOff size={16} aria-hidden="true" />,
  signin: <LogIn size={16} aria-hidden="true" />,
};

export function SyncBadge({ sync, lang }: { sync: SyncState; lang: UrlState['lang'] }) {
  if (sync === 'idle') return null;
  if (sync === 'signin') {
    const returnTo = encodeURIComponent(location.pathname + location.search);
    return (
      <a
        className="v-sync"
        data-sync={sync}
        role="status"
        href={`/design/api/auth/login?returnTo=${returnTo}`}
      >
        {SYNC_ICON[sync]}
        {t(lang, 'signin')}
      </a>
    );
  }
  return (
    <span className="v-sync" data-sync={sync} role="status">
      {SYNC_ICON[sync]}
      {t(lang, sync as MessageKey)}
    </span>
  );
}

export function Toolbar({
  ui,
  set,
  layers,
}: {
  ui: UrlState;
  set: (p: Partial<UrlState>) => void;
  layers: string[];
}) {
  const say = (k: MessageKey) => t(ui.lang, k);
  const px = 14;
  return (
    <div className="v-toolbar">
      <Seg
        label={say('mode')}
        icon={<Sun size={px} />}
        value={ui.mode}
        onChange={(mode) => set({ mode })}
        options={[
          { value: 'light', text: say('light'), icon: <Sun size={px} aria-hidden="true" /> },
          { value: 'dark', text: say('dark'), icon: <Moon size={px} aria-hidden="true" /> },
          { value: 'auto', text: say('auto'), icon: <SunMoon size={px} aria-hidden="true" /> },
        ]}
      />
      <Seg
        label={say('skin')}
        icon={<Palette size={px} />}
        value={ui.skin}
        onChange={(skin) => set({ skin })}
        options={SKINS.map((s) => ({ value: s, text: s }))}
      />
      <Seg
        label={say('scale')}
        icon={<ZoomIn size={px} />}
        value={ui.scale}
        onChange={(scale) => set({ scale })}
        options={SCALES.map((s) => ({ value: s, text: `${s}%` }))}
      />
      <Seg
        label={say('language')}
        icon={<Languages size={px} />}
        value={ui.lang}
        onChange={(lang) => set({ lang })}
        options={[
          { value: 'fr', text: 'FR' },
          { value: 'en', text: 'EN' },
        ]}
      />
      <Seg<Frame>
        label={say('frame')}
        icon={<Monitor size={px} />}
        value={ui.frame}
        onChange={(frame) => set({ frame })}
        options={[
          { value: 'fit', text: say('fit') },
          { value: 'phone', text: say('phone'), icon: <Smartphone size={px} aria-hidden="true" /> },
          { value: 'tablet', text: say('tablet'), icon: <Tablet size={px} aria-hidden="true" /> },
          {
            value: 'desktop',
            text: say('desktop'),
            icon: <Monitor size={px} aria-hidden="true" />,
          },
        ]}
      />
      <label className="v-select">
        <Layers size={px} aria-hidden="true" />
        <span className="v-sr">{say('layer')}</span>
        <select value={ui.layer} onChange={(e) => set({ layer: e.target.value })}>
          <option value="">{`${say('layer')}: ${say('allLayers')}`}</option>
          {layers.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <Button
        className="v-chip"
        icon={<Filter size={px} aria-hidden="true" />}
        aria-pressed={ui.undecided}
        onClick={() => set({ undecided: !ui.undecided })}
      >
        {say('undecided')}
      </Button>
      <Button
        className="v-chip"
        icon={<Layers size={px} aria-hidden="true" />}
        aria-pressed={ui.single}
        onClick={() => set({ single: !ui.single })}
      >
        {say('singles')}
      </Button>
    </div>
  );
}
