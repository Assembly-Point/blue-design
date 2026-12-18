/**
 * Settings.tsx: the Settings window of every APDS app, with its sections and a search box.
 *
 * Context: each app has one place where people change how it looks, speaks and behaves. This is
 * that place, the same in every app, so a user who learns it in one app knows it in the next. It
 * is opened from the app chrome (see Layout.tsx) and reached by URL under /settings/*.
 * What it implements: SettingsWindow shows the sections (appearance, performance, language,
 * shortcuts, data, experimental, debug, about) as a side list on wide screens and as tabs on
 * phones. Each section is built from the parts already in the shell and from @apds/tokens and
 * @apds/adaptive. A search box filters every setting (searchSettings), and arrow keys move between
 * sections. settingsIndex builds the searchable list from the message table.
 * Gotcha: the section is kept in the URL, so a link to a section opens it directly.
 */
import { BatteryLeaf, PerformanceSettings } from '@apds/adaptive';
import type { Locale } from '@apds/i18n/core';
import { ThemePicker } from '@apds/tokens';
import {
  Bug,
  Database,
  Download,
  FlaskConical,
  Info,
  Keyboard,
  Languages,
  Music,
  Palette,
  RotateCcw,
  Search,
  ShieldCheck,
  Terminal,
  Trash2,
  UserRound,
} from 'lucide-react';
import { type KeyboardEvent, type ReactNode, useMemo, useRef, useState } from 'react';
import { About, type AboutProps } from './About';
import { type MsgKey, useT } from './catalog';
import { DeleteAllDialog, ExportAllDialog } from './DataDialogs';
import { DebugLog } from './DebugLog';
import type { DataSource, WipeTargets } from './data-ops';
import { useFlags } from './flags';
import { Btn, Row, Switch } from './parts';
import { SectionUndo } from './SectionUndo';
import {
  availableSections,
  nextIndex,
  type SectionId,
  type SettingEntry,
  searchSettings,
} from './settings-nav';
import '@apds/adaptive/adaptive.css';
import './shell.css';

const ICONS: Record<SectionId, ReactNode> = {
  appearance: <Palette size={16} />,
  performance: <BatteryLeaf size={16} />,
  language: <Languages size={16} />,
  shortcuts: <Keyboard size={16} />,
  data: <Database size={16} />,
  experimental: <FlaskConical size={16} />,
  debug: <Bug size={16} />,
  about: <Info size={16} />,
  profile: <UserRound size={16} />,
  audio: <Music size={16} />,
  security: <ShieldCheck size={16} />,
};

/** The message key of each section's title and tab label. */
const SECTION_KEY: Record<SectionId, MsgKey> = {
  appearance: 'Menu.Settings.Appearance.Title',
  performance: 'Menu.Settings.Performance.Title',
  language: 'Menu.Settings.Language.Title',
  shortcuts: 'Menu.Settings.Shortcuts.Title',
  data: 'Menu.Settings.Data.Title',
  experimental: 'Menu.Settings.Experimental.Title',
  debug: 'Menu.Settings.Debug.Title',
  about: 'Menu.Settings.About.Title',
  profile: 'Menu.Settings.Profile.Title',
  audio: 'Menu.Settings.Audio.Title',
  security: 'Menu.Settings.Security.Title',
};

export interface SettingsProps {
  variant: 'sidebar' | 'tabs' | 'scroll';
  section: SectionId;
  onSection: (s: SectionId) => void;
  lang: Locale;
  onLang: (l: Locale) => void;
  about: AboutProps;
  shortcuts?: { action: string; keys: string }[];
  exportSources?: readonly DataSource[];
  wipe?: WipeTargets;
  /** Erases the signed-in person's cloud documents too. Pass it only when signed in. */
  deleteCloud?: () => Promise<{ docs: number }>;
  /** App-supplied content. Replaces a built-in section, or adds one (profile, audio, security). */
  extra?: Partial<Record<SectionId, ReactNode>>;
  /** Sections that get a "reset this section" button. */
  resettable?: readonly SectionId[];
  onReset?: (s: SectionId) => void;
}

/** Index that feeds the search box. Labels come from the same messages as the UI. */
export function settingsIndex(t: (k: MsgKey) => string): SettingEntry[] {
  return [
    {
      id: 'theme',
      section: 'appearance',
      label: t('Menu.Settings.Appearance.Theme.Title'),
      keywords: 'dark light sombre clair',
    },
    {
      id: 'performance',
      section: 'performance',
      label: t('Menu.Settings.Performance.Title'),
      keywords: 'economy économie battery batterie leaf feuille speed vitesse animations',
    },
    {
      id: 'language',
      section: 'language',
      label: t('Menu.Settings.Language.Title'),
      keywords: 'français english',
    },
    {
      id: 'shortcuts',
      section: 'shortcuts',
      label: t('Menu.Settings.Shortcuts.Title'),
      keywords: 'keyboard clavier',
    },
    {
      id: 'profile',
      section: 'profile',
      label: t('Menu.Settings.Profile.Title'),
      keywords: 'name nom avatar',
    },
    {
      id: 'audio',
      section: 'audio',
      label: t('Menu.Settings.Audio.Title'),
      keywords: 'sound son volume music musique',
    },
    {
      id: 'security',
      section: 'security',
      label: t('Menu.Settings.Security.Title'),
      keywords: 'session sign out',
    },
    {
      id: 'export',
      section: 'data',
      label: t('Menu.Settings.Data.Export.Title'),
      keywords: 'backup json',
    },
    {
      id: 'delete',
      section: 'data',
      label: t('Menu.Settings.Data.Delete.Title'),
      keywords: 'erase effacer',
    },
    {
      id: 'experimental',
      section: 'experimental',
      label: t('Menu.Settings.Experimental.Switch.Label'),
    },
    {
      id: 'developer',
      section: 'debug',
      label: t('Menu.Settings.Debug.Developer.Label'),
      keywords: 'dev',
    },
    {
      id: 'log',
      section: 'debug',
      label: t('Shell.DebugLog.CopyForAi.Action'),
      keywords: 'log journal',
    },
    {
      id: 'version',
      section: 'about',
      label: t('Menu.Settings.About.Version.Label'),
      keywords: 'build',
    },
  ];
}

function Section({ id, p }: { id: SectionId; p: SettingsProps }) {
  const t = useT();
  const [flags, setFlag] = useFlags();
  const [exp, setExp] = useState(false);
  const [del, setDel] = useState(false);
  const custom = p.extra?.[id];
  if (custom !== undefined) return custom;
  switch (id) {
    case 'profile':
    case 'audio':
    case 'security':
      return null;
    case 'appearance':
      return <ThemePicker variant="list" locale={p.lang} />;
    case 'performance':
      return <PerformanceSettings />;
    case 'language':
      return (
        <Row icon={<Languages size={16} />} label={t('Menu.Settings.Language.Title')}>
          <fieldset
            className="aps-fs"
            aria-label={t('Menu.Settings.Language.Title')}
            style={{ display: 'flex', gap: 4 }}
          >
            {(['fr', 'en'] as const).map((l) => (
              <Btn
                key={l}
                icon={<Languages size={16} />}
                label={l === 'fr' ? 'Français' : 'English'}
                aria-pressed={p.lang === l}
                onClick={() => p.onLang(l)}
              />
            ))}
          </fieldset>
        </Row>
      );
    case 'shortcuts':
      return (
        <div>
          {(p.shortcuts ?? []).map((s) => (
            <Row key={s.action} icon={<Keyboard size={16} />} label={s.action}>
              <kbd>{s.keys}</kbd>
            </Row>
          ))}
        </div>
      );
    case 'data':
      return (
        <div style={{ display: 'grid', gap: 8 }}>
          <Btn
            icon={<Download size={16} />}
            label={t('Menu.Settings.Data.Export.Title')}
            onClick={() => setExp(true)}
          />
          <Btn
            tone="danger"
            icon={<Trash2 size={16} />}
            label={t('Menu.Settings.Data.Delete.Title')}
            onClick={() => setDel(true)}
          />
          <ExportAllDialog
            open={exp}
            onClose={() => setExp(false)}
            app={p.about.name}
            sources={p.exportSources ?? []}
          />
          {p.wipe && (
            <DeleteAllDialog
              open={del}
              onClose={() => setDel(false)}
              targets={p.wipe}
              deleteCloud={p.deleteCloud}
            />
          )}
        </div>
      );
    case 'experimental':
      return (
        <Row icon={<FlaskConical size={16} />} label={t('Menu.Settings.Experimental.Switch.Label')}>
          <Switch
            checked={flags.experimental}
            onChange={(v) => setFlag('experimental', v)}
            label={t('Menu.Settings.Experimental.Switch.Label')}
          />
        </Row>
      );
    case 'debug':
      return (
        <div style={{ display: 'grid', gap: 8 }}>
          <Row icon={<Terminal size={16} />} label={t('Menu.Settings.Debug.Developer.Label')}>
            <Switch
              checked={flags.developer}
              onChange={(v) => setFlag('developer', v)}
              label={t('Menu.Settings.Debug.Developer.Label')}
            />
          </Row>
          {flags.developer && (
            <DebugLog context={{ app: p.about.name, version: p.about.version }} />
          )}
        </div>
      );
    case 'about':
      return <About {...p.about} />;
  }
}

/** Sections whose changes are live settings: each change gets an Undo toast. Data (wipe), security and profile (own undo) are not wrapped. */
const UNDOABLE: readonly SectionId[] = [
  'appearance',
  'performance',
  'language',
  'shortcuts',
  'experimental',
  'debug',
  'audio',
];

function SectionBody({ id, p }: { id: SectionId; p: SettingsProps }) {
  if (!UNDOABLE.includes(id)) return <Section id={id} p={p} />;
  return (
    <SectionUndo>
      <Section id={id} p={p} />
    </SectionUndo>
  );
}

/** Settings window body in three variants: sidebar, tabs or one long scroll. Section is controlled (URL). */
export function SettingsWindow(p: SettingsProps) {
  const t = useT();
  const [q, setQ] = useState('');
  const idx = useMemo(() => settingsIndex(t), [t]);
  const ids = availableSections(Object.keys(p.extra ?? {}));
  const hits = q.trim()
    ? searchSettings(
        idx.filter((e) => ids.includes(e.section)),
        q,
      )
    : [];
  const nav = useRef<HTMLDivElement>(null);
  const onKey = (e: KeyboardEvent) => {
    const i = ids.indexOf(p.section);
    const n = nextIndex(e.key, i, ids.length);
    if (n !== i) {
      e.preventDefault();
      const next = ids[n] as SectionId;
      p.onSection(next);
      nav.current?.querySelector<HTMLElement>(`[data-s="${next}"]`)?.focus();
    }
  };
  const search = (
    <div style={{ position: 'relative' }}>
      <Search
        size={16}
        style={{ position: 'absolute', left: 12, top: 14, opacity: 0.6 }}
        aria-hidden
      />
      <input
        className="aps-input"
        style={{ paddingLeft: 36 }}
        type="search"
        value={q}
        placeholder={t('Menu.Settings.Search.Placeholder')}
        aria-label={t('Menu.Settings.Search.Placeholder')}
        onChange={(e) => setQ(e.target.value)}
      />
    </div>
  );
  const results = q.trim() && (
    <div role="listbox" aria-label={t('Menu.Settings.Search.Label')}>
      {hits.length === 0 && <p className="aps-mute">{t('Menu.Settings.Results.Empty')}</p>}
      {hits.map((h) => (
        <Btn
          key={h.id}
          role="option"
          aria-selected={false}
          className="aps-ghost"
          style={{ width: '100%', justifyContent: 'flex-start' }}
          icon={ICONS[h.section]}
          label={`${h.label}  ·  ${t(SECTION_KEY[h.section])}`}
          onClick={() => {
            setQ('');
            p.onSection(h.section);
          }}
        />
      ))}
    </div>
  );

  if (p.variant === 'scroll') {
    return (
      <div className="aps aps-set" data-variant="scroll">
        {search}
        {results}
        {ids.map((id) => (
          <section key={id} id={`set-${id}`} aria-labelledby={`h-${id}`}>
            <h3 className="aps-h" id={`h-${id}`}>
              {t(SECTION_KEY[id])}
            </h3>
            <SectionBody id={id} p={p} />
          </section>
        ))}
      </div>
    );
  }

  return (
    <div className="aps aps-set" data-variant={p.variant}>
      <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
        {search}
        <div
          className="aps-set-nav"
          role="tablist"
          aria-orientation={p.variant === 'sidebar' ? 'vertical' : 'horizontal'}
          ref={nav}
          onKeyDown={onKey}
        >
          {ids.map((id) => (
            <Btn
              key={id}
              role="tab"
              data-s={id}
              icon={ICONS[id]}
              label={t(SECTION_KEY[id])}
              aria-selected={p.section === id}
              tabIndex={p.section === id ? 0 : -1}
              className={p.variant === 'tabs' ? 'aps-ghost' : ''}
              active={p.section === id}
              onClick={() => p.onSection(id)}
            />
          ))}
        </div>
      </div>
      <div className="aps-set-body" role="tabpanel" aria-label={t(SECTION_KEY[p.section])}>
        {results || (
          <>
            <h3 className="aps-h">{t(SECTION_KEY[p.section])}</h3>
            {p.onReset && p.resettable?.includes(p.section) && (
              <Btn
                icon={<RotateCcw size={16} />}
                label={t('Menu.Settings.Reset.Action')}
                onClick={() => p.onReset?.(p.section)}
              />
            )}
            <SectionBody id={p.section} p={p} />
          </>
        )}
      </div>
    </div>
  );
}
