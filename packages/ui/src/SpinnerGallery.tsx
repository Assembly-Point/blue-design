/**
 * SpinnerGallery.tsx: a showcase page of every spinner, with a colour switch.
 *
 * Where it lives: packages/ui, used on the design wiki (the Components section) so a
 * designer or developer can see all the loaders at once before picking one.
 *
 * What it gives you: SpinnerGallery draws each kind from SPINNER_KINDS at the chosen size
 * and lets you switch between the rainbow, accent and mono tones. The buttons above the
 * grid are toggles (aria-pressed) that show the current tone.
 *
 * Worth knowing: it is a display component only. Nothing here is needed by the apps at
 * runtime, so it can be left out of a production bundle without side effects.
 */
import { Circle, CircleDot, Palette } from 'lucide-react';
import { useState } from 'react';
import { cn } from './cn';
import { SPINNER_CURSOR, SPINNER_KINDS, Spinner, type SpinnerTone } from './Spinner';

const TONES: SpinnerTone[] = ['rainbow', 'accent', 'mono'];

/** Every spinner on one page, with a colour switch. */
export function SpinnerGallery({ size = 56 }: { size?: number }) {
  const [tone, setTone] = useState<SpinnerTone>('rainbow');
  return (
    <div className="flex w-full flex-col gap-4">
      <fieldset className="m-0 flex flex-wrap items-center gap-2 border-0 p-0">
        <legend className="sr-only">Colour</legend>
        <Palette className="size-4 text-mute" aria-hidden />
        {TONES.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tone === t}
            onClick={() => setTone(t)}
            className={cn(
              'cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc',
              tone === t
                ? 'border-acc bg-acc/15 text-acc hover:bg-acc/25 active:bg-acc/35'
                : 'border-line text-mute hover:border-acc hover:bg-acc/10 hover:text-fg active:bg-acc/20',
            )}
          >
            {tone === t ? <CircleDot size={14} aria-hidden /> : <Circle size={14} aria-hidden />}
            {t}
          </button>
        ))}
      </fieldset>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3">
        {SPINNER_KINDS.map((k) => (
          <figure
            key={k.id}
            title={k.note}
            className="m-0 flex flex-col items-center gap-3 rounded-blue-design border border-line bg-bg px-2 py-5"
          >
            <Spinner kind={k.id} tone={tone} size={size} label={k.name} />
            <figcaption className="text-center text-xs text-mute">
              {k.name}
              {SPINNER_CURSOR[k.id] !== 'none' && (
                <span className="block">{SPINNER_CURSOR[k.id]}</span>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
