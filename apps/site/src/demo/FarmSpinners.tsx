/**
 * FarmSpinners.tsx: every spinner of the design system, each named after a berry chore.
 *
 * Where it lives: apps/site/src/demo, the first section of the demo front page.
 * Problem: SpinnerGallery in the ui package shows the spinners under their design names. Here they are
 * shown the way Bleuet uses them: "Sorting the berries", "Biscuit tastes the batch".
 * What it does: a colour switch (rainbow, theme, mono) and a grid of Spinner with the chore as caption.
 * Gotcha: the spinner ids come from SPINNER_KINDS, so a new kind appears here without a change.
 */
import { SPINNER_KINDS, Spinner, type SpinnerTone } from '@blue-design/ui';
import { Leaf, Palette } from 'lucide-react';
import { useState } from 'react';
import { Ds } from '../farm/xray';
import { useLang } from '../useLang';
import { useShowcaseT } from './catalog.showcase';
import { SPINNER_TASKS } from './spinnerTasks';

const TONES = [
  ['rainbow', 'Demo.Showcase.Spinners.Tone.Rainbow.Action'],
  ['accent', 'Demo.Showcase.Spinners.Tone.Accent.Action'],
  ['mono', 'Demo.Showcase.Spinners.Tone.Mono.Action'],
] as const satisfies readonly (readonly [SpinnerTone, string])[];

export function FarmSpinners() {
  const t = useShowcaseT();
  const lang = useLang();
  const [tone, setTone] = useState<SpinnerTone>('rainbow');
  return (
    <div className="flex w-full flex-col gap-4">
      <fieldset className="m-0 flex flex-wrap items-center gap-2 border-0 p-0">
        <legend className="sr-only">{t('Demo.Showcase.Spinners.Tone.Label')}</legend>
        <Palette className="size-4 text-mute" aria-hidden />
        {TONES.map(([id, key]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tone === id}
            onClick={() => setTone(id)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc ${
              tone === id
                ? 'border-acc bg-acc/15 text-acc hover:bg-acc/25 active:bg-acc/35'
                : 'border-line text-mute hover:border-acc hover:bg-acc/10 hover:text-fg active:bg-acc/20'
            }`}
          >
            <Leaf className="size-3.5" aria-hidden />
            {t(key)}
          </button>
        ))}
      </fieldset>
      <Ds name="Spinner">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3">
          {SPINNER_KINDS.map((k) => (
            <figure
              key={k.id}
              className="m-0 flex h-full flex-col items-center gap-3 rounded-blue-design border border-line bg-bg px-2 py-5"
            >
              <Spinner kind={k.id} tone={tone} size={56} label={SPINNER_TASKS[k.id][lang]} />
              <figcaption className="text-center text-xs text-mute">
                {SPINNER_TASKS[k.id][lang]}
              </figcaption>
            </figure>
          ))}
        </div>
      </Ds>
    </div>
  );
}
