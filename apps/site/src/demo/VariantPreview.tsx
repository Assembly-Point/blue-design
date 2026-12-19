/**
 * VariantPreview.tsx: the index of every catalog variant (/demo/variants) and one variant in a frame (/demo/variant/<id>).
 *
 * Problem: variants that live in packages were never mounted on a built page, so authors could not
 * take proof screenshots of them (the builder drew some as empty boxes).
 * What it does: the index lists collectVariants() grouped by package with a search box. The frame renders
 * one variant with its sample props, on a light or dark background and at a phone, tablet or desktop width.
 * Mode and width live in the URL (?mode=dark&width=390), so a link or a screenshot restores the view.
 * Gotcha: a variant whose render throws shows an error note, never an empty box. build.mjs writes one static
 * folder per variant id, because the host has no rewrite rules.
 */

import { useTheme } from '@blue-design/tokens';
import { collectVariants, type RegisteredVariant } from '@blue-design/variants';
import { Link, useParams } from '@tanstack/react-router';
import {
  ArrowLeft,
  type LucideIcon,
  Monitor,
  Moon,
  Search,
  Smartphone,
  Sun,
  Tablet,
} from 'lucide-react';
import { Component, type ReactNode, useMemo, useState } from 'react';
import { useSiteT } from '../i18n';
import {
  filterVariants,
  findVariant,
  groupByLayer,
  PREVIEW_WIDTHS,
  type PreviewMode,
  type PreviewWidth,
  previewStateFrom,
} from './variantPreviewModel';

const WIDTH_LABELS = {
  390: 'Site.Variants.Width.Phone.Label',
  768: 'Site.Variants.Width.Tablet.Label',
  1280: 'Site.Variants.Width.Desktop.Label',
} as const satisfies Record<PreviewWidth, string>;
const WIDTH_ICONS: Record<PreviewWidth, LucideIcon> = {
  390: Smartphone,
  768: Tablet,
  1280: Monitor,
};

/** Shows the error note for a variant that throws, so the frame never stays empty. */
class VariantBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <VariantError /> : this.props.children;
  }
}

function VariantError() {
  const t = useSiteT();
  return <p role="alert">{t('Site.Variants.Error.Title')}</p>;
}

function VariantStage({ variant, mode }: { variant: RegisteredVariant; mode: PreviewMode }) {
  const node = variant.render({ mode, skin: 'default', lang: 'fr', scale: 100 });
  if (node === null || node === undefined)
    throw new Error(`variant ${variant.id} rendered nothing`);
  return <>{node}</>;
}

function setUrlParam(name: string, value: string) {
  const params = new URLSearchParams(window.location.search);
  params.set(name, value);
  window.history.replaceState(null, '', `${window.location.pathname}?${params}`);
}

function ToggleButton({
  pressed,
  icon: Icon,
  label,
  onClick,
}: {
  pressed: boolean;
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={label}
      title={label}
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 40,
        height: 40,
        border: `1px solid ${pressed ? 'var(--ap-accent)' : 'var(--ap-surface-2, currentColor)'}`,
        borderRadius: 8,
        background: pressed ? 'var(--ap-accent)' : 'transparent',
        color: pressed ? 'var(--ap-on-accent, var(--ap-black))' : 'inherit',
        cursor: 'pointer',
      }}
    >
      <Icon size={18} aria-hidden="true" />
    </button>
  );
}

/** /demo/variants: every catalog variant, grouped by package, with a search box. */
export function VariantIndexPage() {
  const t = useSiteT();
  const [query, setQuery] = useState('');
  const variants = useMemo(() => collectVariants(), []);
  const matches = filterVariants(variants, query);
  return (
    <main style={{ padding: 24, maxWidth: 960, margin: '0 auto' }}>
      <h1>{t('Site.Variants.Title')}</h1>
      <p>{t('Site.Variants.Count', { count: variants.length })}</p>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '16px 0' }}>
        <Search size={18} aria-hidden="true" />
        <span className="sr-only">{t('Site.Variants.Search.Label')}</span>
        <input
          type="search"
          value={query}
          placeholder={t('Site.Variants.Search.Placeholder')}
          onChange={(e) => setQuery(e.target.value)}
          style={{ flex: 1, padding: 8, font: 'inherit' }}
        />
      </label>
      {matches.length === 0 && <p>{t('Site.Variants.Empty')}</p>}
      {groupByLayer(matches).map(([layer, group]) => (
        <section key={layer}>
          <h2>{layer}</h2>
          <ul>
            {group.map((v) => (
              <li key={v.key}>
                <Link to="/demo/variant/$id" params={{ id: v.id }}>
                  {v.component} · {v.name}
                </Link>{' '}
                <code>{v.id}</code>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}

/** /demo/variant/<id>: one variant on a light or dark background at a phone, tablet or desktop width. */
export function VariantPreviewPage() {
  const t = useSiteT();
  const { id = '' } = useParams({ strict: false });
  const variant = useMemo(() => findVariant(collectVariants(), id), [id]);
  const initial = previewStateFrom(window.location.search);
  const { resolvedMode } = useTheme();
  // No ?mode= in the link: start on the site's own light or dark theme.
  const hasModeParam = new URLSearchParams(window.location.search).has('mode');
  const [mode, setMode] = useState<PreviewMode>(
    hasModeParam ? initial.mode : resolvedMode === 'dark' ? 'dark' : 'light',
  );
  const [width, setWidth] = useState<PreviewWidth>(initial.width);

  const pickMode = (next: PreviewMode) => {
    setMode(next);
    setUrlParam('mode', next);
  };
  const pickWidth = (next: PreviewWidth) => {
    setWidth(next);
    setUrlParam('width', String(next));
  };

  return (
    <main style={{ padding: 24 }}>
      <Link to="/demo/variants">
        <ArrowLeft size={16} aria-hidden="true" /> {t('Site.Variants.Back.Action')}
      </Link>
      <h1>{variant ? `${variant.component} · ${variant.name}` : id}</h1>
      {!variant && <p role="alert">{t('Site.Variants.Unknown.Title', { id })}</p>}
      <div
        role="group"
        aria-label={t('Site.Variants.Frame.Label')}
        style={{ display: 'flex', gap: 8 }}
      >
        <ToggleButton
          pressed={mode === 'light'}
          icon={Sun}
          label={t('Site.Variants.Mode.Light.Label')}
          onClick={() => pickMode('light')}
        />
        <ToggleButton
          pressed={mode === 'dark'}
          icon={Moon}
          label={t('Site.Variants.Mode.Dark.Label')}
          onClick={() => pickMode('dark')}
        />
        {PREVIEW_WIDTHS.map((px) => (
          <ToggleButton
            key={px}
            pressed={width === px}
            icon={WIDTH_ICONS[px]}
            label={t(WIDTH_LABELS[px])}
            onClick={() => pickWidth(px)}
          />
        ))}
      </div>
      {variant && (
        <div
          data-mode={mode}
          style={{
            colorScheme: mode,
            width: `min(${width}px, 100%)`,
            marginTop: 16,
            padding: 16,
            background: 'var(--ap-bg)',
            color: 'var(--ap-fg, inherit)',
            border: '1px dashed var(--ap-surface-2, currentColor)',
            borderRadius: 8,
          }}
        >
          <VariantBoundary>
            <VariantStage variant={variant} mode={mode} />
          </VariantBoundary>
        </div>
      )}
    </main>
  );
}
