/**
 * demos.tsx: small live examples of every shell piece, used by the demo app and the variants list.
 *
 * Context: the shell is documented with real, working examples, not pictures. The demo app and the
 * wiki render these, and the variants catalogue (variants.ts) names each one.
 * What it implements: DemoShell (an app shell with a sidebar and tabs), DemoSettings (the Settings
 * window in one of its layouts), DemoUpdate (the strip, the pill or the changelog), DemoCi (the CI
 * pill with a fake fetcher), DemoMixer, DemoCredits, DemoLicenses and DemoSplash.
 * Gotcha: DemoCi uses a fake fetcher, so the demos show sample data instead of a live build.
 */

import { I18nProvider, type Locale } from '@blue-design/i18n/core';
import { BarChart3, Settings as Cog, FileText, Home, Play, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CreditsCarousel, CreditsRoll, Licenses } from '../About';
import { type Bus, MixerList, MixerStrips, useMixer } from '../AudioMixer';
import { CiPill } from '../CiPill';
import { useT } from '../catalog';
import type { CiFetcher } from '../ci-progress';
import { AppShell, Widget } from '../Layout';
import { MobileNav, type NavItem, Tabs } from '../Nav';
import { type SettingsProps, SettingsWindow } from '../Settings';
import { Splash } from '../Splash';
import type { SectionId } from '../settings-nav';
import { UpdateChangelog, UpdatePill, UpdateStrip } from '../Update';

type ShellT = ReturnType<typeof useT>;

function navItems(t: ShellT): NavItem[] {
  return [
    { id: 'home', label: t('Shell.Demo.Nav.Home.Label'), icon: <Home size={20} />, pinned: true },
    {
      id: 'stats',
      label: t('Shell.Demo.Nav.Stats.Label'),
      icon: <BarChart3 size={20} />,
      pinned: true,
    },
    {
      id: 'team',
      label: t('Shell.Demo.Nav.Team.Label'),
      icon: <Users size={20} />,
      pinned: true,
      badge: { count: 3 },
    },
    {
      id: 'docs',
      label: t('Shell.Demo.Nav.Docs.Label'),
      icon: <FileText size={20} />,
      badge: { dot: true },
    },
    {
      id: 'set',
      label: t('Shell.Demo.Nav.Settings.Label'),
      icon: <Cog size={20} />,
      badge: { count: 2, alert: true },
    },
  ];
}

export function DemoShell() {
  const t = useT();
  const [nav, setNav] = useState('home');
  const [tab, setTab] = useState('a');
  return (
    <div
      style={{
        height: 420,
        position: 'relative',
        overflow: 'hidden',
        border: '1px solid var(--ap-border)',
      }}
    >
      <AppShell
        title="Blue Design" // i18n-ignore
        sidebar={<div style={{ padding: 12 }}>{t('Shell.Demo.App.Sidebar.Label')}</div>}
        inspector={<div style={{ padding: 12 }}>{t('Shell.Demo.App.Inspector.Label')}</div>}
        dock={
          <Tabs
            label={t('Shell.Demo.App.Dock.Label')}
            active={tab}
            onSelect={setTab}
            tabs={[
              {
                id: 'a',
                label: t('Shell.Demo.App.Journal.Title'),
                icon: <FileText size={16} />,
                priority: 0,
                panel: <p style={{ padding: 8 }}>{t('Shell.Demo.App.Journal.Title')}</p>,
              },
              {
                id: 'b',
                label: t('Shell.Demo.App.Output.Title'),
                icon: <BarChart3 size={16} />,
                priority: 1,
                panel: <p style={{ padding: 8 }}>{t('Shell.Demo.App.Output.Title')}</p>,
              },
              {
                id: 'c',
                label: t('Shell.Demo.App.Team.Title'),
                icon: <Users size={16} />,
                priority: 2,
                panel: <p style={{ padding: 8 }}>{t('Shell.Demo.App.Team.Title')}</p>,
              },
            ]}
          />
        }
        mobileNav={<MobileNav items={navItems(t)} active={nav} onSelect={setNav} />}
      >
        <div style={{ padding: 12, display: 'grid', gap: 12 }}>
          <Widget
            title={t('Shell.Demo.App.Widget.Title')}
            compact={<p>{t('Shell.Demo.App.Widget.Compact.Description')}</p>}
          >
            <p>{t('Shell.Demo.App.Widget.Details.Description')}</p>
          </Widget>
        </div>
      </AppShell>
    </div>
  );
}

function aboutInfo(t: ShellT) {
  return {
    name: 'Blue Design',
    version: '0.2.0',
    builtAt: '2026-12-17T14:00:00Z',
    links: [{ label: t('Shell.Demo.About.Site.Label'), href: 'https://alderoberge.com/design' }],
  };
}

export function DemoSettings({ variant }: { variant: SettingsProps['variant'] }) {
  const t = useT();
  const [section, setSection] = useState<SectionId>('appearance');
  const [lang, setLang] = useState<Locale>('fr');
  return (
    <I18nProvider initialLocale={lang} key={lang} persist={false}>
      <SettingsWindow
        variant={variant}
        section={section}
        onSection={setSection}
        lang={lang}
        onLang={setLang}
        about={aboutInfo(t)}
        shortcuts={[{ action: 'Palette', keys: 'Ctrl+K' }]}
        wipe={{ databases: ['apds'], localKeyPrefixes: ['ap.'] }}
      />
    </I18nProvider>
  );
}

export function DemoUpdate({ kind }: { kind: 'strip' | 'pill' | 'log' }) {
  const t = useT();
  const info = {
    version: '0.3.0',
    notes: [t('Shell.Demo.Update.Note.Description')],
    changelogUrl: '#changelog',
  };
  return kind === 'strip' ? (
    <UpdateStrip info={info} onDismiss={() => undefined} />
  ) : kind === 'pill' ? (
    <UpdatePill info={info} />
  ) : (
    <UpdateChangelog info={info} />
  );
}

let started = Date.now();
const fakeCi: CiFetcher = async () => {
  const elapsed = Date.now() - started;
  if (elapsed > 40_000) started = Date.now();
  return {
    run: { id: 1, status: elapsed < 2000 ? 'queued' : 'running', startedAt: started + 2000 },
    pastDurationsMs: [30_000, 40_000, 35_000],
  };
};
export const DemoCi = () => <CiPill fetcher={fakeCi} />;

function demoBuses(t: ShellT): Bus[] {
  return [
    { id: 'music', label: t('Shell.Demo.Mixer.Music.Label') },
    { id: 'sfx', label: t('Shell.Demo.Mixer.Sfx.Label') },
    { id: 'voice', label: t('Shell.Demo.Mixer.Voice.Label') },
  ];
}
export function DemoMixer({ strips }: { strips: boolean }) {
  const t = useT();
  const buses = useMemo(() => demoBuses(t), [t]);
  const [s, set] = useMixer(buses);
  return strips ? (
    <MixerStrips buses={buses} state={s} onState={set} />
  ) : (
    <MixerList buses={buses} state={s} onState={set} />
  );
}

export const DemoCredits = ({ roll }: { roll: boolean }) => {
  const t = useT();
  const credits = [
    { name: 'Alexandre', role: t('Shell.Demo.Credits.Lead.Label') },
    { name: 'Claude', role: t('Shell.Demo.Credits.Build.Label') },
  ];
  return roll ? <CreditsRoll credits={credits} /> : <CreditsCarousel credits={credits} />;
};
export const DemoLicenses = () => (
  <Licenses
    notices={[
      { name: 'React', license: 'MIT' },
      { name: 'lucide-react', license: 'ISC' },
    ]}
  />
);
export const DemoSplash = () => {
  const t = useT();
  const [ready, setReady] = useState(false);
  return (
    <Splash
      ready={ready}
      delayMs={0}
      title="Blue Design" // i18n-ignore
      logo={
        <button type="button" onClick={() => setReady(true)}>
          <Play size={14} aria-hidden />
          {t('Shell.Demo.Splash.Ready.Action')}
        </button>
      }
    />
  );
};
