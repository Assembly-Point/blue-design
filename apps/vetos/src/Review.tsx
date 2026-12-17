/**
 * Review.tsx: the focused review mode of Vetos, one variant at a time, for a quick pass.
 *
 * Where it lives: apps/vetos/src, a view opened from the toolbar, next to the gallery.
 * Problem: the gallery shows many variants at once, which makes a careful decision hard. A reviewer
 * who wants to go through the backlog needs one design on screen and no distractions.
 * What it does: shows the current variant large, with Keep, Maybe and Veto buttons (VariantCard
 * holds the same verdicts). After an answer, the next undecided variant appears automatically.
 * Gotcha: decisions are read from the store, so this view and the summary always agree.
 */
import { Button } from '@apds/ui';
import type { RegisteredVariant } from '@apds/variants';
import { ArrowLeft, ArrowRight, PartyPopper } from 'lucide-react';
import { type MessageKey, t } from './i18n';
import { useVetos } from './store';
import type { UrlState } from './url';
import { VariantCard } from './VariantCard';

/** One design at a time: look at it, answer Keep, Maybe or Veto, and the next undecided one appears. */
export function Review({
  shown,
  ui,
  set,
}: {
  shown: RegisteredVariant[];
  ui: UrlState;
  set: (p: Partial<UrlState>) => void;
}) {
  const decisions = useVetos((s) => s.decisions);
  const say = (k: MessageKey) => t(ui.lang, k);
  const decided = (v: RegisteredVariant) => !!decisions[v.key]?.verdict;

  const at = shown.findIndex((v) => v.key === ui.focus);
  const index =
    at >= 0
      ? at
      : Math.max(
          0,
          shown.findIndex((v) => !decided(v)),
        );
  const current = shown[index];
  const left = shown.filter((v) => !decided(v)).length;

  if (!current) return <p className="v-empty">{say('noMatch')}</p>;

  const siblings = shown.filter((v) => v.component === current.component);
  const letter = siblings.length > 1 ? String.fromCharCode(65 + siblings.indexOf(current)) : '';
  const go = (to: number) => {
    const v = shown[(to + shown.length) % shown.length];
    if (v) set({ focus: v.key });
  };
  // After an answer, jump to the next design that still needs one.
  const afterAnswer = () => {
    const next =
      shown.slice(index + 1).find((v) => !decided(v)) ??
      shown.find((v) => !decided(v) && v !== current);
    if (next) set({ focus: next.key });
  };

  return (
    <section className="v-review" aria-label={say('gallery')}>
      <p className="v-purpose">{say('reviewHelp')}</p>
      <header className="v-rhead">
        <h2>{current.component}</h2>
        <p>
          {letter ? `${say('variantWord')} ${letter} · ` : ''}
          {`${index + 1} / ${shown.length}`}
        </p>
      </header>

      <VariantCard
        key={current.key}
        variant={current}
        letter={letter || undefined}
        ui={ui}
        focused
        onFocus={() => ui.focus !== current.key && set({ focus: current.key })}
        onAnswered={afterAnswer}
      />

      <nav className="v-rnav" aria-label={say('gallery')}>
        <Button
          variant="ghost"
          icon={<ArrowLeft size={16} aria-hidden="true" />}
          onClick={() => go(index - 1)}
        >
          {say('previous')}
        </Button>
        <span>{left === 0 ? '' : `${left} ${say('toGo')}`}</span>
        <Button variant="ghost" onClick={() => go(index + 1)}>
          {say('next')}
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </nav>

      {left === 0 && (
        <p className="v-done" role="status">
          <PartyPopper size={18} aria-hidden="true" />
          {say('allDone')}
          <a href="?view=summary">{say('seeSummary')}</a>
        </p>
      )}
    </section>
  );
}
