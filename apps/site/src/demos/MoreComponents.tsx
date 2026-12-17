/**
 * MoreComponents.tsx: extra side-by-side examples (button variants, inputs, sliders, spinners) against shadcn/ui.
 *
 * Where it lives: apps/site/src/demos, a section of the Comparisons page.
 * Problem: the first comparison rows cover only the basics. Readers also want to see variants,
 * form fields, loading states and sound feedback, next to the shadcn/ui look.
 * What it does: lists each control in its variants, each row a Pair of APDS (left) and a shadcn-style
 * lookalike (right), using the shared Pair layout and the shadcn look's theme class.
 * Gotcha: NAME and THEME at the top of the file are the labels and CSS class used for every row. Change them there.
 */
import { Button, Input, Slider, Spinner } from '@apds/ui';
import { Check, Loader2, Mail, Plus, Search, Trash2, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { Pair } from './Pair';

const NAME = 'shadcn/ui';
const THEME = 'sh';

function Variants() {
  return (
    <Pair
      title="Button variants"
      name={NAME}
      themeClass={THEME}
      apds={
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
  return (
    <Pair
      title="Icon-only buttons"
      name={NAME}
      themeClass={THEME}
      apds={
        <div className="flex gap-2">
          <Button variant="primary" aria-label="Add" icon={<Plus className="size-4" />} />
          <Button variant="ghost" aria-label="Search" icon={<Search className="size-4" />} />
          <Button variant="danger" aria-label="Delete" icon={<Trash2 className="size-4" />} />
        </div>
      }
      other={
        <div className="flex gap-2">
          <button type="button" className="sh-btn sh-icon" aria-label="Add">
            <Plus className="size-4" />
          </button>
          <button type="button" className="sh-btn sh-icon" data-v="ghost" aria-label="Search">
            <Search className="size-4" />
          </button>
          <button type="button" className="sh-btn sh-icon" data-v="destructive" aria-label="Delete">
            <Trash2 className="size-4" />
          </button>
        </div>
      }
    />
  );
}

function LoadingButton() {
  const [busy, setBusy] = useState(false);
  const run = () => {
    setBusy(true);
    setTimeout(() => setBusy(false), 1800);
  };
  return (
    <Pair
      title="Loading button"
      name={NAME}
      themeClass={THEME}
      apds={
        <Button variant="primary" icon={<Mail className="size-4" />} loading={busy} onClick={run}>
          {busy ? 'Sending' : 'Send email'}
        </Button>
      }
      other={
        <button type="button" className="sh-btn sh-gap" disabled={busy} onClick={run}>
          {busy ? (
            <Loader2 className="sh-spin size-4" aria-hidden />
          ) : (
            <Mail className="size-4" aria-hidden />
          )}
          {busy ? 'Sending' : 'Send email'}
        </button>
      }
    />
  );
}

function Spinners() {
  return (
    <Pair
      title="Spinner"
      name={NAME}
      themeClass={THEME}
      apds={
        <div className="flex items-center gap-4">
          <Spinner kind="ring" size={32} label="Loading" />
          <Spinner kind="dots" size={32} label="Loading" />
          <Spinner kind="bars" size={32} tone="accent" label="Loading" />
        </div>
      }
      other={
        <div className="flex items-center gap-4">
          <Loader2 className="sh-spin size-8" role="img" aria-label="Loading" />
        </div>
      }
    />
  );
}

function InputError() {
  const [v, setV] = useState('alex@');
  const bad = !/^\S+@\S+\.\S+$/.test(v);
  return (
    <Pair
      title="Input with validation error"
      name={NAME}
      themeClass={THEME}
      apds={
        <Input
          label="Email"
          icon={<Mail className="size-4" />}
          value={v}
          onChange={(e) => setV(e.target.value)}
          error={bad ? 'Enter a valid email address.' : undefined}
        />
      }
      other={
        <div>
          <label className="sh-label" htmlFor="sh-more-email">
            Email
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
              Enter a valid email address.
            </p>
          )}
        </div>
      }
    />
  );
}

function SliderRow() {
  const [v, setV] = useState(40);
  return (
    <Pair
      title="Slider with live value"
      name={NAME}
      themeClass={THEME}
      apds={
        <Slider
          label="Volume"
          icon={<Volume2 className="size-4" />}
          value={v}
          onChange={setV}
          format={(n) => `${n} %`}
        />
      }
      other={
        <div>
          <div className="sh-row">
            <label className="sh-label" htmlFor="sh-more-vol">
              Volume
            </label>
            <output htmlFor="sh-more-vol" className="sh-mute">
              {v} %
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
  return (
    <Pair
      title="Disabled controls"
      name={NAME}
      themeClass={THEME}
      apds={
        <div className="flex flex-wrap items-end gap-2">
          <Button variant="primary" icon={<Check className="size-4" />} disabled>
            Save
          </Button>
          <Input label="Name" value="Locked" readOnly disabled className="min-w-40" />
        </div>
      }
      other={
        <div className="flex flex-wrap items-end gap-2">
          <button type="button" className="sh-btn sh-gap" disabled>
            Save
          </button>
          <div>
            <label className="sh-label" htmlFor="sh-more-dis">
              Name
            </label>
            <input id="sh-more-dis" className="sh-input" value="Locked" readOnly disabled />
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
