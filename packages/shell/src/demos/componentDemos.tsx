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

import { I18nProvider, type Locale } from '@apds/i18n/core';
import { BarChart3, Settings as Cog, FileText, Home, Users } from 'lucide-react';
import { useState } from 'react';
import { CreditsCarousel, CreditsRoll, Licenses } from '../About';
import { type Bus, MixerList, MixerStrips, useMixer } from '../AudioMixer';
import { CiPill } from '../CiPill';
import { shellMsg } from '../catalog';
import type { CiFetcher } from '../ci-progress';
import { AppShell, Widget } from '../Layout';
import { MobileNav, type NavItem, Tabs } from '../Nav';
import { type SettingsProps, SettingsWindow } from '../Settings';
import { Splash } from '../Splash';
import type { SectionId } from '../settings-nav';
import { UpdateChangelog, UpdatePill, UpdateStrip } from '../Update';

const NAV: NavItem[] = [
  { id: 'home', label: 'Accueil', icon: <Home size={20} />, pinned: true },
  { id: 'stats', label: 'Stats', icon: <BarChart3 size={20} />, pinned: true },
  { id: 'team', label: 'Équipe', icon: <Users size={20} />, pinned: true },
  { id: 'docs', label: 'Docs', icon: <FileText size={20} /> },
  { id: 'set', label: 'Réglages', icon: <Cog size={20} /> },
];

export function DemoShell() {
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
        title={shellMsg('Shell.Demo.Brand.Title')}
        sidebar={<div style={{ padding: 12 }}>{shellMsg('Shell.Demo.Sidebar.Label')}</div>}
        inspector={<div style={{ padding: 12 }}>{shellMsg('Shell.Demo.Inspector.Label')}</div>}
        dock={
          <Tabs
            label={shellMsg('Shell.Dock.Label')}
            active={tab}
            onSelect={setTab}
            tabs={[
              {
                id: 'a',
                label: 'Journal',
                icon: <FileText size={16} />,
                priority: 0,
                panel: <p style={{ padding: 8 }}>{shellMsg('Shell.Demo.Log.Label')}</p>,
              },
              {
                id: 'b',
                label: 'Sorties',
                icon: <BarChart3 size={16} />,
                priority: 1,
                panel: <p style={{ padding: 8 }}>{shellMsg('Shell.Demo.Output.Label')}</p>,
              },
              {
                id: 'c',
                label: 'Équipe',
                icon: <Users size={16} />,
                priority: 2,
                panel: <p style={{ padding: 8 }}>{shellMsg('Shell.Demo.Team.Label')}</p>,
              },
            ]}
          />
        }
        mobileNav={<MobileNav items={NAV} active={nav} onSelect={setNav} />}
      >
        <div style={{ padding: 12, display: 'grid', gap: 12 }}>
          <Widget
            title={shellMsg('Shell.Demo.Widget.Title')}
            compact={<p>{shellMsg('Shell.Demo.Summary.Label')}</p>}
          >
            <p>{shellMsg('Shell.Demo.Expanded.Hint')}</p>
          </Widget>
        </div>
      </AppShell>
    </div>
  );
}

const ABOUT = {
  name: 'APDS',
  version: '0.2.0',
  builtAt: '2026-12-17T14:00:00Z',
  links: [{ label: 'Site', href: 'https://alderoberge.com/design' }],
};

export function DemoSettings({ variant }: { variant: SettingsProps['variant'] }) {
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
        about={ABOUT}
        shortcuts={[{ action: 'Palette', keys: 'Ctrl+K' }]}
        wipe={{ databases: ['apds'], localKeyPrefixes: ['ap.'] }}
      />
    </I18nProvider>
  );
}

const INFO = { version: '0.3.0', notes: ['Nouveau panneau'], changelogUrl: '#changelog' };
export const DemoUpdate = ({ kind }: { kind: 'strip' | 'pill' | 'log' }) =>
  kind === 'strip' ? (
    <UpdateStrip info={INFO} onDismiss={() => undefined} />
  ) : kind === 'pill' ? (
    <UpdatePill info={INFO} />
  ) : (
    <UpdateChangelog info={INFO} />
  );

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

const BUSES: Bus[] = [
  { id: 'music', label: 'Musique' },
  { id: 'sfx', label: 'Effets' },
  { id: 'voice', label: 'Voix' },
];
export function DemoMixer({ strips }: { strips: boolean }) {
  const [s, set] = useMixer(BUSES);
  return strips ? (
    <MixerStrips buses={BUSES} state={s} onState={set} />
  ) : (
    <MixerList buses={BUSES} state={s} onState={set} />
  );
}

export const DemoCredits = ({ roll }: { roll: boolean }) => {
  const credits = [
    { name: 'Alexandre', role: 'Direction' },
    { name: 'Claude', role: 'Construction' },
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
  const [ready, setReady] = useState(false);
  return (
    <Splash
      ready={ready}
      delayMs={0}
      title={shellMsg('Shell.Demo.Brand.Title')}
      logo={
        <button type="button" onClick={() => setReady(true)}>
          ready
        </button>
      }
    />
  );
};
