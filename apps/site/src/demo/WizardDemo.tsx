/**
 * WizardDemo.tsx: the "Plant a new field" wizard, five steps with validation and a summary.
 *
 * Where it lives: apps/site/src/demo, route /demo/wizard.
 * What it does: variety, soil pH check (refuses a reading outside 4.0 to 5.5 and says what to do), rows and
 * spacing, irrigation, then a summary with the plan (plants, hectares, yield, cost). The current step is in
 * the URL (?step=N), so a link restores it.
 * Gotcha: the rules are in plantPlan.ts and tested there; this file only draws them. The numbers on the
 * summary are planning estimates and the card says so.
 */
import { useLocale } from '@blue-design/i18n';
import {
  Button,
  createWizard,
  Input,
  LanguageSwitcher,
  Slider,
  Wizard,
  type WizardState,
  type WizardStepDef,
} from '@blue-design/ui';
import { Check, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { FIELDS, L, VARIETIES } from '../farm/domain';
import { Ds } from '../farm/xray';
import {
  checkPh,
  DEFAULT_LAYOUT,
  IRRIGATIONS,
  type Irrigation,
  type Layout,
  planField,
} from './plantPlan';
import { usePlayFlowT } from './playFlow.i18n';

/** Reads the 1 based ?step=N from the URL, so a link restores the step. */
function stepFromUrl(count: number): number {
  const n = Number(new URLSearchParams(window.location.search).get('step'));
  return Number.isInteger(n) && n >= 1 && n <= count ? n - 1 : 0;
}

function writeStepToUrl(index: number) {
  const url = new URL(window.location.href);
  url.searchParams.set('step', String(index + 1));
  window.history.replaceState(window.history.state, '', url);
}

const NEXT_FIELD_NUMBER = FIELDS.length + 1;

/** A five step flow with validation and a finish state, to check the layout and keys. */
export function WizardDemo() {
  const t = usePlayFlowT();
  const { locale } = useLocale();
  const money = (n: number) =>
    new Intl.NumberFormat(locale === 'fr' ? 'fr-CA' : 'en-CA', {
      style: 'currency',
      currency: 'CAD',
      maximumFractionDigits: 0,
    }).format(n);

  const steps: WizardStepDef[] = [
    {
      id: 'variety',
      title: t('Flow.Wizard.Step.Variety'),
      required: true,
      validate: (v) => (typeof v === 'string' ? null : t('Flow.Wizard.Variety.Required')),
    },
    {
      id: 'soil',
      title: t('Flow.Wizard.Step.Soil'),
      required: true,
      validate: (v) => {
        const check = checkPh(v);
        return check.ok ? null : t(`Flow.Wizard.Ph.${check.reason}`, { ph: check.value ?? '' });
      },
    },
    { id: 'rows', title: t('Flow.Wizard.Step.Rows') },
    {
      id: 'water',
      title: t('Flow.Wizard.Step.Water'),
      required: true,
      validate: (v) => (typeof v === 'string' ? null : t('Flow.Wizard.Variety.Required')),
    },
    { id: 'review', title: t('Flow.Wizard.Step.Review') },
  ];
  const [state, setState] = useState<WizardState>(() => ({
    ...createWizard(steps),
    current: stepFromUrl(steps.length),
  }));
  const [finished, setFinished] = useState<Readonly<Record<string, unknown>> | null>(null);
  const change = (next: WizardState) => {
    setState(next);
    writeStepToUrl(next.current);
  };

  const varietyOf = (id: unknown) => VARIETIES.find((v) => v.id === id);
  const planOf = (answers: Readonly<Record<string, unknown>>) =>
    planField({
      varietyId: String(answers.variety ?? ''),
      layout: (answers.rows as Layout | undefined) ?? DEFAULT_LAYOUT,
      irrigation: (answers.water as Irrigation | undefined) ?? 'drip',
    });

  if (finished) {
    const plan = planOf(finished);
    return (
      <div className="flex max-w-3xl flex-col gap-5">
        <h1 className="m-0 text-3xl font-bold">{t('Flow.Wizard.Title')}</h1>
        <div className="flex flex-col gap-3 rounded-blue-design border border-line p-6">
          <p className="m-0 flex items-center gap-2 font-semibold">
            <Check className="size-4 shrink-0 text-acc" aria-hidden="true" />
            {t('Flow.Wizard.Done', {
              n: NEXT_FIELD_NUMBER,
              bushes: plan.bushes,
              variety: varietyOf(finished.variety)?.name ?? '',
            })}
          </p>
          <div>
            <Button
              variant="secondary"
              icon={<RotateCcw className="size-4" />}
              onClick={() => {
                setFinished(null);
                change(createWizard(steps));
              }}
            >
              {t('Flow.Wizard.Restart.Action')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="m-0 text-3xl font-bold">{t('Flow.Wizard.Title')}</h1>
        <LanguageSwitcher variant="toggle" />
      </div>
      <Ds name="Wizard">
        <Wizard
          steps={steps}
          state={state}
          onChange={change}
          onFinish={setFinished}
          onCancel={() => change(createWizard(steps))}
          renderStep={(index, api) => {
            if (index === 0) {
              const chosen = varietyOf(api.answer);
              return (
                <div className="flex flex-col gap-3">
                  <fieldset className="m-0 flex flex-wrap gap-2 border-0 p-0">
                    <legend className="sr-only">{t('Flow.Wizard.Variety.Legend')}</legend>
                    {VARIETIES.map((v) => (
                      <Button
                        key={v.id}
                        variant="secondary"
                        pearl={api.answer === v.id}
                        aria-pressed={api.answer === v.id}
                        icon={api.answer === v.id ? <Check className="size-4" /> : undefined}
                        onClick={() => api.setAnswer(v.id)}
                      >
                        {v.name}
                      </Button>
                    ))}
                  </fieldset>
                  {chosen && (
                    <p className="m-0 text-sm text-mute">
                      {t('Flow.Wizard.Variety.Detail', {
                        type: t(`Flow.Wizard.Type.${chosen.type}`),
                        ripens: t(`Flow.Wizard.Ripens.${chosen.ripens}`),
                        brix: chosen.brix,
                        kg: chosen.yieldKg,
                      })}
                      {'. '}
                      {L(chosen.note, locale)}
                    </p>
                  )}
                </div>
              );
            }
            if (index === 1) {
              return (
                <div className="flex flex-col gap-2">
                  <Input
                    label={t('Flow.Wizard.Ph.Label')}
                    inputMode="decimal"
                    value={typeof api.answer === 'string' ? api.answer : ''}
                    onChange={(event) => api.setAnswer(event.target.value)}
                  />
                  <p className="m-0 text-sm text-mute">{t('Flow.Wizard.Ph.Hint')}</p>
                </div>
              );
            }
            if (index === 2) {
              const layout = (api.answer as Layout | undefined) ?? DEFAULT_LAYOUT;
              return (
                <div className="flex flex-col gap-4">
                  <Slider
                    label={t('Flow.Wizard.Rows.Count')}
                    min={2}
                    max={20}
                    step={1}
                    value={layout.rows}
                    onChange={(rows) => api.setAnswer({ ...layout, rows })}
                  />
                  <Slider
                    label={t('Flow.Wizard.Rows.Spacing')}
                    min={0.9}
                    max={1.8}
                    step={0.1}
                    value={layout.spacingM}
                    format={(n) => t('Flow.Wizard.Rows.Format.Spacing', { n: n.toFixed(1) })}
                    onChange={(spacingM) => api.setAnswer({ ...layout, spacingM })}
                  />
                </div>
              );
            }
            if (index === 3) {
              return (
                <fieldset className="m-0 flex flex-wrap gap-2 border-0 p-0">
                  <legend className="sr-only">{t('Flow.Wizard.Water.Legend')}</legend>
                  {IRRIGATIONS.map((value) => (
                    <Button
                      key={value}
                      variant="secondary"
                      pearl={api.answer === value}
                      aria-pressed={api.answer === value}
                      icon={api.answer === value ? <Check className="size-4" /> : undefined}
                      onClick={() => api.setAnswer(value)}
                    >
                      {t(`Flow.Wizard.Water.${value}`)}
                    </Button>
                  ))}
                </fieldset>
              );
            }
            const plan = planOf(state.answers);
            const ph = checkPh(state.answers.soil);
            const water = String(state.answers.water ?? 'drip') as Irrigation;
            return (
              <div className="flex flex-col gap-2">
                <h3 className="m-0 text-base font-semibold">
                  {t('Flow.Wizard.Review.Title', { n: NEXT_FIELD_NUMBER })}
                </h3>
                <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
                  <li>
                    {t('Flow.Wizard.Review.Line.Plants', {
                      bushes: plan.bushes,
                      variety: varietyOf(state.answers.variety)?.name ?? '',
                      ha: plan.hectares,
                    })}
                  </li>
                  <li>{t('Flow.Wizard.Review.Line.Soil', { ph: ph.ok ? ph.value : '' })}</li>
                  <li>
                    {t('Flow.Wizard.Review.Line.Water', { water: t(`Flow.Wizard.Water.${water}`) })}
                  </li>
                  <li>{t('Flow.Wizard.Review.Line.Yield', { kg: plan.yieldKg })}</li>
                  <li>{t('Flow.Wizard.Review.Line.Cost', { cost: money(plan.costCad) })}</li>
                </ul>
                <p className="m-0 text-xs text-mute">{t('Flow.Wizard.Review.Estimate')}</p>
              </div>
            );
          }}
        />
      </Ds>
    </div>
  );
}
