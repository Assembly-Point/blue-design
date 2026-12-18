/**
 * MoreComponents.tsx: extra side-by-side examples (button variants, inputs, sliders, spinners) against shadcn/ui.
 *
 * Where it lives: apps/site/src/demos, a section of the Comparisons page.
 * Problem: the first comparison rows cover only the basics. Readers also want to see variants,
 * form fields, loading states and sound feedback, next to the shadcn/ui look.
 * What it does: lists each control in its variants, each row a Pair of Blue Design (left) and a shadcn-style
 * lookalike (right), using the shared Pair layout and the shadcn look's theme class.
 * Gotcha: NAME and THEME at the top of the file are the labels and CSS class used for every row. Change them there.
 */
import { Button, Input, Slider, Spinner } from '@blue-design/ui';
import { Check, Loader2, Mail, Plus, Search, Trash2, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { useComparisonT } from './catalog.comparisons';
import { Pair } from './Pair';

const NAME = 'shadcn/ui';
const THEME = 'sh';

function Variants() {
  const t = useComparisonT();
  return (
    <Pair
      title={t('Site.Comparisons.Demo.Variants.Title')}
      name={NAME}
      themeClass={THEME}
      blueDesign={
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" icon={<Plus className="size-4" />}>
            Primary
          </Button>
          <Button variant="secondary" icon={<Check className="size-4" />}>
            Secondary
          </Button>
          <Button variant="ghost" icon={<Search className="size-4" />}>
            Ghost
          </Button>
          <Button variant="danger" icon={<Trash2 className="size-4" />}>
            Danger
          </Button>
        </div>
      }
      other={
        <div className="flex flex-wrap gap-2">
          <button type="button" className="sh-btn">
            Default
          </button>
          <button type="button" className="sh-btn" data-v="secondary">
            Secondary
          </button>
          <button type="button" className="sh-btn" data-v="ghost">
            Ghost
          </button>
          <button type="button" className="sh-btn" data-v="destructive">
            Destructive
          </button>
        </div>
      }
    />
  );
}

function IconOnly() {
  const t = useComparisonT();
  const add = t('Site.Comparisons.Demo.Icon.Add.Label');
  const search = t('Site.Comparisons.Demo.Icon.Search.Label');
  const remove = t('Site.Comparisons.Demo.Icon.Delete.Label');
  return (
    <Pair
      title={t('Site.Comparisons.Demo.IconOnly.Title')}
      name={NAME}
      themeClass={THEME}
      blueDesign={
        <div className="flex gap-2">
          <Button variant="primary" aria-label={add} icon={<Plus className="size-4" />} />
          <Button variant="ghost" aria-label={search} icon={<Search className="size-4" />} />
          <Button variant="danger" aria-label={remove} icon={<Trash2 className="size-4" />} />
        </div>
      }
      other={
        <div className="flex gap-2">
          <button type="button" className="sh-btn sh-icon" aria-label={add}>
            <Plus className="size-4" />
          </button>
          <button type="button" className="sh-btn sh-icon" data-v="ghost" aria-label={search}>
            <Search className="size-4" />
          </button>
          <button type="button" className="sh-btn sh-icon" data-v="destructive" aria-label={remove}>
            <Trash2 className="size-4" />
          </button>
        </div>
      }
    />
  );
}

function LoadingButton() {
  const t = useComparisonT();
  const [busy, setBusy] = useState(false);
  const run = () => {
    setBusy(true);
    setTimeout(() => setBusy(false), 1800);
  };
  const label = busy
    ? t('Site.Comparisons.Demo.Loading.Sending.Label')
    : t('Site.Comparisons.Demo.Loading.Send.Label');
  return (
    <Pair
      title={t('Site.Comparisons.Demo.Loading.Button.Title')}
      name={NAME}
      themeClass={THEME}
      blueDesign={
        <Button variant="primary" icon={<Mail className="size-4" />} loading={busy} onClick={run}>
          {label}
        </Button>
      }
      other={
        <button type="button" className="sh-btn sh-gap" disabled={busy} onClick={run}>
          {busy ? (
            <Loader2 className="sh-spin size-4" aria-hidden />
          ) : (
            <Mail className="size-4" aria-hidden />
          )}
          {label}
        </button>
      }
    />
  );
}

function Spinners() {
  const t = useComparisonT();
  const loading = t('Site.Comparisons.Demo.Loading.Label');
  return (
    <Pair
      title={t('Site.Comparisons.Demo.Spinner.Title')}
      name={NAME}
      themeClass={THEME}
      blueDesign={
        <div className="flex items-center gap-4">
          <Spinner kind="ring" size={32} label={loading} />
          <Spinner kind="dots" size={32} label={loading} />
          <Spinner kind="bars" size={32} tone="accent" label={loading} />
        </div>
      }
      other={
        <div className="flex items-center gap-4">
          <Loader2 className="sh-spin size-8" role="img" aria-label={loading} />
        </div>
      }
    />
  );
}

function InputError() {
  const t = useComparisonT();
  const [v, setV] = useState('alex@');
  const bad = !/^\S+@\S+\.\S+$/.test(v);
  const message = t('Site.Comparisons.Demo.InputError.Message');
  return (
    <Pair
      title={t('Site.Comparisons.Demo.InputError.Title')}
      name={NAME}
      themeClass={THEME}
      blueDesign={
        <Input
          label={t('Site.Comparisons.Demo.Input.Email.Label')}
          icon={<Mail className="size-4" />}
          value={v}
          onChange={(e) => setV(e.target.value)}
          error={bad ? message : undefined}
        />
      }
      other={
        <div>
          <label className="sh-label" htmlFor="sh-more-email">
            {t('Site.Comparisons.Demo.Input.Email.Label')}
          </label>
          <input
            id="sh-more-email"
            className="sh-input"
            value={v}
            aria-invalid={bad}
            aria-describedby="sh-more-email-err"
            data-bad={bad || undefined}
            onChange={(e) => setV(e.target.value)}
          />
          {bad && (
            <p id="sh-more-email-err" className="sh-err">
              {message}
            </p>
          )}
        </div>
      }
    />
  );
}

function SliderRow() {
  const t = useComparisonT();
  const [v, setV] = useState(40);
  const volume = t('Site.Comparisons.Demo.Volume.Label');
  return (
    <Pair
      title={t('Site.Comparisons.Demo.Slider.Title')}
      name={NAME}
      themeClass={THEME}
      blueDesign={
        <Slider
          label={volume}
          icon={<Volume2 className="size-4" />}
          value={v}
          onChange={setV}
          format={(n) => t('Site.Comparisons.Demo.Percent.Value', { n })}
        />
      }
      other={
        <div>
          <div className="sh-row">
            <label className="sh-label" htmlFor="sh-more-vol">
              {volume}
            </label>
            <output htmlFor="sh-more-vol" className="sh-mute">
              {t('Site.Comparisons.Demo.Percent.Value', { n: v })}
            </output>
          </div>
          <input
            id="sh-more-vol"
            type="range"
            className="sh-slider"
            min={0}
            max={100}
            value={v}
            onChange={(e) => setV(Number(e.target.value))}
          />
        </div>
      }
    />
  );
}

function Disabled() {
  const t = useComparisonT();
  return (
    <Pair
      title={t('Site.Comparisons.Demo.Disabled.Title')}
      name={NAME}
      themeClass={THEME}
      blueDesign={
        <div className="flex flex-wrap items-end gap-2">
          <Button variant="primary" icon={<Check className="size-4" />} disabled>
            {t('Site.Comparisons.Demo.Save.Action')}
          </Button>
          <Input
            label={t('Site.Comparisons.Demo.Name.Label')}
            value={t('Site.Comparisons.Demo.Locked.Value')}
            readOnly
            disabled
            className="min-w-40"
          />
        </div>
      }
      other={
        <div className="flex flex-wrap items-end gap-2">
          <button type="button" className="sh-btn sh-gap" disabled>
            {t('Site.Comparisons.Demo.Save.Action')}
          </button>
          <div>
            <label className="sh-label" htmlFor="sh-more-dis">
              {t('Site.Comparisons.Demo.Name.Label')}
            </label>
            <input
              id="sh-more-dis"
              className="sh-input"
              value={t('Site.Comparisons.Demo.Locked.Value')}
              readOnly
              disabled
            />
          </div>
        </div>
      }
    />
  );
}

export function MoreComponents() {
  return (
    <>
      <Variants />
      <IconOnly />
      <LoadingButton />
      <Spinners />
      <InputError />
      <SliderRow />
      <Disabled />
    </>
  );
}
