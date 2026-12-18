/**
 * About.tsx: the About screen of a Blue Design app, with version, build time, credits and licences.
 *
 * Context: @blue-design/shell is the set of app-chrome pieces every Blue Design app shares (the layout, the
 * navigation, settings, the splash and update banners). About is the page a user reaches from
 * Settings to learn what they are running and who made it. Apps give it their own name and version.
 * What it implements: About (name, version, build time and links), CreditsRoll (a list of names),
 * CreditsCarousel (the same names as a slowly moving carousel with pause and step controls), and
 * Licenses (the notices the app must show). Text comes from the shell's message table (useT), so
 * it follows the French or English setting.
 * Gotcha: builtAt must be an ISO string; it is shown in the user's local time.
 */
import { Award, ChevronLeft, ChevronRight, ExternalLink, Pause, Play, Scale } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useT } from './catalog';
import { Btn, Row } from './parts';
import './shell.css';

export interface AboutProps {
  name: string;
  version: string;
  /** ISO build time */
  builtAt?: string;
  links?: { label: string; href: string }[];
}

export function About({ name, version, builtAt, links = [] }: AboutProps) {
  const t = useT();
  return (
    <div className="aps" style={{ display: 'grid', gap: 4 }}>
      <h3 className="aps-h">{name}</h3>
      <Row icon={<Award size={16} />} label={t('Menu.Settings.About.Version.Label')}>
        <code>{version}</code>
      </Row>
      {builtAt && (
        <Row icon={<Award size={16} />} label={t('Menu.Settings.About.BuiltAt.Label')}>
          <time dateTime={builtAt}>{new Date(builtAt).toLocaleString()}</time>
        </Row>
      )}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 8 }}>
        {links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            style={{ textDecoration: 'none' }}
            target="_blank"
            rel="noreferrer"
          >
            <Btn icon={<ExternalLink size={16} />} label={l.label} tabIndex={-1} />
          </a>
        ))}
      </div>
    </div>
  );
}

export interface Credit {
  name: string;
  role: string;
}

/** Scrolling credits, pauses on hover and honors reduced motion (becomes a plain list). */
export function CreditsRoll({ credits }: { credits: readonly Credit[] }) {
  const t = useT();
  return (
    <section className="aps" aria-label={t('Menu.Settings.About.Credits.Title')}>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region must be keyboard reachable */}
      <div className="aps-roll" tabIndex={0}>
        <div>
          {credits.map((c) => (
            <div key={c.name}>
              <strong>{c.name}</strong>
              <div className="aps-mute">{c.role}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** One credit at a time with previous, next and auto-play. */
export function CreditsCarousel({
  credits,
  intervalMs = 3500,
}: {
  credits: readonly Credit[];
  intervalMs?: number;
}) {
  const t = useT();
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const n = credits.length;
  useEffect(() => {
    if (!playing || n < 2) return;
    const id = setInterval(() => setI((x) => (x + 1) % n), intervalMs);
    return () => clearInterval(id);
  }, [playing, n, intervalMs]);
  const c = credits[i];
  if (!c) return null;
  return (
    <section
      className="aps"
      aria-label={t('Menu.Settings.About.Credits.Title')}
      style={{ display: 'grid', gap: 8, textAlign: 'center' }}
    >
      <div aria-live="polite" style={{ minHeight: 64 }}>
        <strong>{c.name}</strong>
        <div className="aps-mute">{c.role}</div>
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
        <Btn
          icon={<ChevronLeft size={16} />}
          aria-label={t('Menu.Settings.About.Player.Previous.Label')}
          onClick={() => setI((i - 1 + n) % n)}
        />
        <Btn
          icon={playing ? <Pause size={16} /> : <Play size={16} />}
          aria-label={
            playing
              ? t('Menu.Settings.About.Player.Pause.Label')
              : t('Menu.Settings.About.Player.Play.Label')
          }
          onClick={() => setPlaying((p) => !p)}
        />
        <Btn
          icon={<ChevronRight size={16} />}
          aria-label={t('Menu.Settings.About.Player.Next.Label')}
          onClick={() => setI((i + 1) % n)}
        />
      </div>
    </section>
  );
}

export interface Notice {
  name: string;
  license: string;
  url?: string;
}

/** Licenses page: the Blue Design licence, then third-party notices. */
export function Licenses({
  notices,
  blueDesignLicense,
}: {
  notices: readonly Notice[];
  /** SPDX id from the repo LICENSE file. Not guessed here. */
  blueDesignLicense?: string;
}) {
  const t = useT();
  return (
    <div className="aps" style={{ display: 'grid', gap: 8 }}>
      <h3 className="aps-h">
        <Scale size={16} style={{ verticalAlign: 'middle' }} />{' '}
        {t('Menu.Settings.About.Licenses.Title')}
      </h3>
      <Row icon={<Scale size={16} />} label={t('Menu.Settings.About.Licenses.BlueDesign.Label')}>
        <strong>{blueDesignLicense ?? t('Menu.Settings.About.Licenses.Unset')}</strong>
      </Row>
      <h4 className="aps-h">{t('Menu.Settings.About.Licenses.ThirdParty.Title')}</h4>
      {notices.map((n) => (
        <Row key={n.name} icon={<Scale size={16} />} label={n.name}>
          {n.url ? (
            <a href={n.url} target="_blank" rel="noreferrer">
              {n.license}
            </a>
          ) : (
            <span>{n.license}</span>
          )}
        </Row>
      ))}
    </div>
  );
}
