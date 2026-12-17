/**
 * VariantCard.tsx: one card per component variant in the Vetos gallery, with its live preview and verdict buttons.
 *
 * Where it lives: apps/vetos/src, drawn many times by the gallery view in App.tsx.
 * Problem: the reviewer needs to see a variant, decide on it in one click, and add a note, with
 * the current decision always visible on the card.
 * What it does: renders the variant (through Frame in the chosen width and mode), shows the verdict
 * buttons from VERDICT_BUTTONS (Keep, Maybe, Veto, each with an icon), and a comment field that
 * saves through the store.
 * Gotcha: VERDICT_BUTTONS is the one list of verdicts. Adding a verdict here also needs the store
 * and the exporters to know it.
 */
import { Button } from '@apds/ui';
import type { RegisteredVariant } from '@apds/variants';
import { Check, CircleHelp, X } from 'lucide-react';
import { Component, type ReactNode, useEffect, useRef } from 'react';
import { Frame } from './Frame';
import { type MessageKey, t } from './i18n';
import { useVetos } from './store';
import { FRAME_WIDTH, type UrlState } from './url';

class Boundary extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };
  static getDerivedStateFromError(e: unknown) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
  render() {
    return this.state.error ? <p className="v-error">{this.state.error}</p> : this.props.children;
  }
}

export const VERDICT_BUTTONS = [
  { verdict: 'keep', key: 'K', icon: Check },
  { verdict: 'veto', key: 'V', icon: X },
  { verdict: 'maybe', key: 'M', icon: CircleHelp },
] as const;

export function VariantCard({
  variant,
  letter,
  ui,
  focused,
  onFocus,
  onAnswered,
}: {
  variant: RegisteredVariant;
  /** A, B, C… when the component has several variants to compare. */
  letter?: string;
  ui: UrlState;
  focused: boolean;
  onFocus: () => void;
  /** Called after a verdict button is pressed (the review moves on). */
  onAnswered?: () => void;
}) {
  const d = useVetos((s) => s.decisions[variant.key]);
  const decide = useVetos((s) => s.decide);
  const setComment = useVetos((s) => s.setComment);
  const ref = useRef<HTMLElement>(null);
  const width = FRAME_WIDTH[ui.frame];
  const resolved =
    ui.mode === 'auto'
      ? matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : ui.mode;

  useEffect(() => {
    if (focused) ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [focused]);

  return (
    <article
      ref={ref}
      className="v-card"
      data-focused={focused}
      data-verdict={d?.verdict ?? 'none'}
      data-testid="variant-card"
      aria-label={`${variant.component} ${variant.name}`}
      onFocusCapture={onFocus}
      onPointerDown={onFocus}
    >
      <header>
        <h3>
          {letter && <span className="v-letter">{letter}</span>}
          {variant.name}
        </h3>
        <code>{variant.key}</code>
      </header>
      <p className="v-note">{variant.note}</p>
      <Frame
        width={width}
        mode={ui.mode}
        skin={ui.skin}
        scale={ui.scale}
        lang={ui.lang}
        title={`${variant.component} ${variant.name}`}
      >
        <Boundary>
          {variant.render({ mode: resolved, skin: ui.skin, lang: ui.lang, scale: ui.scale })}
        </Boundary>
      </Frame>
      <fieldset className="v-actions v-fieldset">
        <legend className="v-sr">{variant.name}</legend>
        {VERDICT_BUTTONS.map(({ verdict, key, icon: Icon }) => (
          <Button
            key={verdict}
            className="v-btn"
            data-verdict={verdict}
            icon={<Icon size={16} aria-hidden="true" />}
            aria-pressed={d?.verdict === verdict}
            onClick={() => {
              decide(variant.key, 'variant', verdict);
              onAnswered?.();
            }}
          >
            {t(ui.lang, verdict as MessageKey)}
            <kbd>{key}</kbd>
          </Button>
        ))}
      </fieldset>
      <details className="v-more" open={!!d?.comment || undefined}>
        <summary>{t(ui.lang, 'addComment')}</summary>
        <textarea
          className="v-comment"
          data-comment={variant.key}
          rows={2}
          aria-label={t(ui.lang, 'comment')}
          placeholder={t(ui.lang, 'comment')}
          value={d?.comment ?? ''}
          onChange={(e) => setComment(variant.key, 'variant', e.target.value)}
        />
      </details>
    </article>
  );
}
