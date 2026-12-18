import {
  Button,
  Checkbox,
  createWizard,
  Input,
  LanguageSwitcher,
  Wizard,
  type WizardState,
  type WizardStepDef,
} from '@blue-design/ui';
import { Check, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useSiteT } from '../i18n';

const TYPES = ['web', 'app', 'doc'] as const;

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

/** A four step flow with validation, optional steps and a finish state, to check the layout and keys. */
export function WizardDemo() {
  const t = useSiteT();
  const steps: WizardStepDef[] = [
    {
      id: 'name',
      title: t('Site.Demo.Wizard.Name.Label'),
      required: true,
      validate: (value) => (value === 'ok' ? null : t('Site.Demo.Wizard.Name.Invalid')),
    },
    { id: 'type', title: t('Site.Demo.Wizard.Type.Label'), required: true },
    { id: 'options', title: t('Site.Demo.Wizard.Step.Options') },
    { id: 'review', title: t('Site.Demo.Wizard.Step.Review') },
  ];
  const [state, setState] = useState<WizardState>(() => {
    const base = createWizard(steps);
    return { ...base, current: stepFromUrl(steps.length) };
  });
  const [finished, setFinished] = useState<Readonly<Record<string, unknown>> | null>(null);
  const change = (next: WizardState) => {
    setState(next);
    writeStepToUrl(next.current);
  };
  const typeLabel = (value: unknown) =>
    value === 'web'
      ? t('Site.Demo.Wizard.Type.Web')
      : value === 'app'
        ? t('Site.Demo.Wizard.Type.App')
        : t('Site.Demo.Wizard.Type.Doc');

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="m-0 text-3xl font-bold">{t('Site.Demo.Page.Wizard.Title')}</h1>
        <LanguageSwitcher variant="toggle" />
      </div>
      <p className="m-0 text-sm text-mute">{t('Site.Demo.Wizard.Intro')}</p>
      {finished ? (
        <div className="flex flex-col gap-3 rounded-blue-design border border-line p-6">
          <p className="m-0 flex items-center gap-2 font-semibold">
            <Check className="size-4 text-acc" aria-hidden="true" />
            {t('Site.Demo.Wizard.Done')}
          </p>
          <Button
            variant="secondary"
            icon={<RotateCcw className="size-4" />}
            onClick={() => {
              setFinished(null);
              change(createWizard(steps));
            }}
          >
            {t('Site.Demo.Wizard.Restart.Action')}
          </Button>
        </div>
      ) : (
        <Wizard
          steps={steps}
          state={state}
          onChange={change}
          onFinish={setFinished}
          onCancel={() => change(createWizard(steps))}
          renderStep={(index, api) => {
            if (index === 0) {
              return (
                <Input
                  label={t('Site.Demo.Wizard.Name.Label')}
                  value={(api.answer as string) ?? ''}
                  onChange={(event) => api.setAnswer(event.target.value)}
                />
              );
            }
            if (index === 1) {
              return (
                <fieldset className="m-0 flex flex-wrap gap-2 border-0 p-0">
                  <legend className="sr-only">{t('Site.Demo.Wizard.Type.Label')}</legend>
                  {TYPES.map((value) => (
                    <Button
                      key={value}
                      variant="secondary"
                      pearl={api.answer === value}
                      aria-pressed={api.answer === value}
                      icon={api.answer === value ? <Check className="size-4" /> : undefined}
                      onClick={() => api.setAnswer(value)}
                    >
                      {typeLabel(value)}
                    </Button>
                  ))}
                </fieldset>
              );
            }
            if (index === 2) {
              return (
                <Checkbox
                  label={t('Site.Demo.Wizard.Options.Notify')}
                  description={t('Site.Demo.Wizard.Options.Hint')}
                  checked={api.answer === true}
                  onChange={(checked) => api.setAnswer(checked)}
                />
              );
            }
            return (
              <p className="m-0 text-base">
                {t('Site.Demo.Wizard.Review.Summary', {
                  name: String(state.answers.name ?? ''),
                  type: typeLabel(state.answers.type),
                })}
              </p>
            );
          }}
        />
      )}
    </div>
  );
}
