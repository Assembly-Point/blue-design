import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';
import { ArrowLeft, ArrowRight, Check, Circle, CircleDot, SkipForward } from 'lucide-react';
import { type ReactNode, useCallback, useState } from 'react';
import { Btn, card, type Lang, tk } from '../kit';
import { clampStep, dotState, readStep, type StepDef, withStep } from './model';

export const onboardingMessages = registerCatalog(
  'systems.onboarding',
  defineMessages(
    {
      'Onboarding.Back.Action': 'Précédent',
      'Onboarding.Next.Action': 'Suivant',
      'Onboarding.Finish.Action': 'Terminer',
      'Onboarding.Skip.Action': 'Passer',
      'Onboarding.Dot.Label': 'Étape',
      'Onboarding.Dot.Of.Label': 'sur',
    },
    {
      'Onboarding.Back.Action': 'Back',
      'Onboarding.Next.Action': 'Next',
      'Onboarding.Finish.Action': 'Finish',
      'Onboarding.Skip.Action': 'Skip',
      'Onboarding.Dot.Label': 'Step',
      'Onboarding.Dot.Of.Label': 'of',
    },
  ),
);

const { useT } = createI18n(onboardingMessages);

/** Current step index synced with `?step=` (replaceState: Back leaves the flow, not the step). */
export function useStepParam(
  ids: string[],
  initial = 0,
  onStep?: (i: number) => void,
): [number, (i: number) => void] {
  const [i, setI] = useState(() => {
    if (typeof window === 'undefined') return clampStep(initial, ids.length);
    return new URLSearchParams(window.location.search).has('step')
      ? readStep(window.location.search, ids)
      : clampStep(initial, ids.length);
  });
  const set = useCallback(
    (next: number) => {
      const c = clampStep(next, ids.length);
      setI(c);
      onStep?.(c);
      if (typeof window !== 'undefined') {
        window.history.replaceState(
          null,
          '',
          `${window.location.pathname}${withStep(window.location.search, ids[c] ?? null)}${window.location.hash}`,
        );
      }
    },
    [ids, onStep],
  );
  return [i, set];
}

export interface OnboardingProps {
  steps: StepDef[];
  /** Content of each step, same order as `steps`. */
  children?: ReactNode[];
  onFinish?: () => void;
  onSkip?: () => void;
  lang?: Lang;
  /** "dots" puts clickable dots on top; "rail" lists steps with labels beside the content. */
  layout?: 'dots' | 'rail';
  /** Step to open on when the URL has no `?step=` (for saved progress). */
  initialStep?: number;
  /** Called on every step change, e.g. to save progress. */
  onStepChange?: (i: number) => void;
}

function Dots({
  steps,
  current,
  go,
  lang,
}: {
  steps: StepDef[];
  current: number;
  go: (i: number) => void;
  lang: Lang;
}) {
  const t = useT(lang);
  return (
    <nav
      aria-label={t('Onboarding.Dot.Label')}
      style={{ display: 'flex', gap: 4, justifyContent: 'center' }}
    >
      {steps.map((s, i) => {
        const st = dotState(i, current);
        return (
          <button
            key={s.id}
            type="button"
            aria-label={`${t('Onboarding.Dot.Label')} ${i + 1} ${t('Onboarding.Dot.Of.Label')} ${steps.length}: ${s.title}`}
            aria-current={st === 'current' ? 'step' : undefined}
            onClick={() => go(i)}
            style={{
              display: 'grid',
              placeItems: 'center',
              width: 32,
              height: 32,
              background: 'transparent',
              border: 0,
              cursor: 'pointer',
              color: st === 'todo' ? tk('line') : tk('acc'),
            }}
          >
            {st === 'done' ? (
              <Check size={14} />
            ) : st === 'current' ? (
              <CircleDot size={14} />
            ) : (
              <Circle size={14} />
            )}
          </button>
        );
      })}
    </nav>
  );
}

export function Onboarding({
  steps,
  children = [],
  onFinish,
  onSkip,
  lang = 'fr',
  layout = 'dots',
  initialStep = 0,
  onStepChange,
}: OnboardingProps) {
  const t = useT(lang);
  const ids = steps.map((s) => s.id);
  const [i, go] = useStepParam(ids, initialStep, onStepChange);
  const step = steps[i];
  const last = i === steps.length - 1;
  if (!step) return null;
  const body = (
    <div style={{ display: 'grid', gap: 10, minHeight: 140 }}>
      <h2 style={{ margin: 0, fontSize: 20 }}>{step.title}</h2>
      {step.body && <p style={{ margin: 0, color: tk('mute') }}>{step.body}</p>}
      {children[i]}
    </div>
  );
  const nav = (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
      <Btn icon={<ArrowLeft size={16} />} disabled={i === 0} onClick={() => go(i - 1)}>
        {t('Onboarding.Back.Action')}
      </Btn>
      <span style={{ display: 'inline-flex', gap: 8 }}>
        {onSkip && !last && (
          <Btn icon={<SkipForward size={16} />} onClick={onSkip}>
            {t('Onboarding.Skip.Action')}
          </Btn>
        )}
        {last ? (
          <Btn primary icon={<Check size={16} />} onClick={onFinish}>
            {t('Onboarding.Finish.Action')}
          </Btn>
        ) : (
          <Btn primary icon={<ArrowRight size={16} />} onClick={() => go(i + 1)}>
            {t('Onboarding.Next.Action')}
          </Btn>
        )}
      </span>
    </div>
  );
  if (layout === 'rail') {
    return (
      <section
        style={{
          ...card,
          display: 'grid',
          gridTemplateColumns: 'minmax(120px, 200px) 1fr',
          gap: 16,
        }}
      >
        <ol
          style={{
            listStyle: 'none',
            margin: 0,
            padding: 0,
            display: 'grid',
            gap: 4,
            alignContent: 'start',
          }}
        >
          {steps.map((s, k) => (
            <li key={s.id}>
              <Btn
                pressed={k === i}
                aria-current={k === i ? 'step' : undefined}
                icon={dotState(k, i) === 'done' ? <Check size={14} /> : <Circle size={14} />}
                onClick={() => go(k)}
                style={{ width: '100%', justifyContent: 'flex-start' }}
              >
                {s.title}
              </Btn>
            </li>
          ))}
        </ol>
        <div style={{ display: 'grid', gap: 16, alignContent: 'space-between' }}>
          {body}
          {nav}
        </div>
      </section>
    );
  }
  return (
    <section style={{ ...card, display: 'grid', gap: 12 }}>
      <Dots steps={steps} current={i} go={go} lang={lang} />
      {body}
      {nav}
    </section>
  );
}
