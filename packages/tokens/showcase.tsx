/**
 * showcase.tsx: a page that shows every colour, size and control of @blue-design/tokens at once.
 *
 * Context: this is not an app. It is a reference for designers and developers, mounted from a dev
 * page or, so the owner can see the whole look in one place, in light and
 * dark, in every skin and at every text scale.
 * What it implements: TokensShowcase lays out the colour roles (background, surfaces, text, accent,
 * status colours), the sample controls, the blue-light filter (BlueLightFilter) and the variant
 * list from variants.ts.
 * Gotcha: it is for review only. Do not import it into a shipped app's routes.
 */
/* Tokens showcase (not an app). Mount <TokensShowcase /> from a dev page. */

import type { Locale } from '@blue-design/i18n/core';
import { BlueLightFilter } from './src/BlueLightFilter';
import { useTokensT } from './src/catalog';
import { variants } from './src/variants';

const colors = [
  'bg',
  'surface',
  'surface-2',
  'border',
  'text',
  'text-muted',
  'accent',
  'accent-soft',
  'ok',
  'warn',
  'danger',
  'info',
];

const box = {
  border: 'var(--ap-border-width) solid var(--ap-border)',
  borderRadius: 'var(--ap-radius-md)',
  background: 'var(--ap-surface-fill)',
} as const;

const scrollModes = [undefined, 'dense', 'overlay'] as const;

export function TokensShowcase({ locale }: { locale?: Locale }) {
  const t = useTokensT(locale);
  return (
    <main style={{ padding: 'var(--ap-space-5)', display: 'grid', gap: 'var(--ap-space-5)' }}>
      <BlueLightFilter />
      <h1 style={{ fontSize: 'var(--ap-text-2xl)', margin: 0 }}>{t('Tokens.Showcase.Title')}</h1>

      <section style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ap-space-2)' }}>
        {colors.map((c) => (
          <div
            key={c}
            style={{
              ...box,
              background: `var(--ap-${c})`,
              width: '7rem',
              padding: 'var(--ap-space-3)',
            }}
          >
            <code
              style={{
                fontSize: 'var(--ap-text-xs)',
                color: 'var(--ap-text)',
                background: 'var(--ap-surface)',
              }}
            >
              --ap-{c}
            </code>
          </div>
        ))}
      </section>

      <section style={{ display: 'flex', gap: 'var(--ap-space-3)' }}>
        {(['sm', 'md', 'lg'] as const).map((r) => (
          <div
            key={r}
            style={{
              ...box,
              borderRadius: `var(--ap-radius-${r})`,
              padding: 'var(--ap-space-4)',
              boxShadow: `var(--ap-shadow-${r})`,
            }}
          >
            radius {r}
          </div>
        ))}
      </section>

      <section style={{ display: 'grid', gap: 'var(--ap-space-2)' }}>
        {(['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const).map((s) => (
          <div key={s} style={{ fontSize: `var(--ap-text-${s})` }}>
            text-{s}: Aa Bb Cc 0123
          </div>
        ))}
      </section>

      <section>
        <h2 style={{ fontSize: 'var(--ap-text-lg)' }}>{t('Tokens.Showcase.Scroll.Title')}</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ap-space-3)' }}>
          {scrollModes.map((mode) => (
            <div
              key={mode ?? 'default'}
              data-scrollbar={mode}
              data-testid={`scroll-${mode ?? 'default'}`}
              style={{
                ...box,
                width: '14rem',
                height: '8rem',
                overflow: 'auto',
                padding: 'var(--ap-space-3)',
              }}
            >
              <strong>{mode ?? 'default'}</strong>
              {[...Array(20).keys()].map((i) => (
                <p key={i} style={{ whiteSpace: 'nowrap', margin: 0 }}>
                  Row {i + 1} with a long line that also scrolls sideways to show both bars
                </p>
              ))}
            </div>
          ))}
        </div>
      </section>

      {variants.map((v) => (
        <section key={v.id}>
          <h2 style={{ fontSize: 'var(--ap-text-lg)' }}>
            {v.component}: {v.name}
          </h2>
          <p style={{ color: 'var(--ap-text-muted)' }}>{v.note}</p>
          {v.render()}
        </section>
      ))}
    </main>
  );
}
