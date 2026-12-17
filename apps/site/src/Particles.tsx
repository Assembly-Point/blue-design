/**
 * Particles.tsx: the particles wiki page, one live stage per effect with its controls.
 *
 * Where it lives: apps/site/src, the /particles page (router.tsx, nav.tsx). It used to be a section
 * of the "magic" page; it now stands on its own because particles are a feature of their own.
 * Problem: effects are easy to overuse and hard to judge from code. Each one must be seen at the
 * size a person would really see it, on a phone as well as a laptop.
 * What it does: a picker of PARTICLE_PRESETS, a stage to click, an ambient toggle for presets that
 * have a continuous mood, an amount slider and a full-screen burst.
 * Gotcha: the sizes are tuned for small screens too. Fireflies blink and stay tiny; streamers and
 * balloons stay small on purpose. Check the look in light and dark, and with economy mode on.
 */
import {
  Button,
  PARTICLE_DEFS,
  PARTICLE_PRESETS,
  type ParticlePreset,
  Particles,
  type ParticlesHandle,
  particles,
} from '@apds/ui';
import { Check, PartyPopper, Wand2 } from 'lucide-react';
import { type ReactNode, useRef, useState } from 'react';

const H2 = ({ children }: { children: ReactNode }) => (
  <h2 className="mt-9 mb-1 text-xl font-semibold">{children}</h2>
);

export function ParticlesPage() {
  const [preset, setPreset] = useState<ParticlePreset>('confetti');
  const [ambient, setAmbient] = useState(false);
  const [intensity, setIntensity] = useState(1);
  const [done, setDone] = useState(false);
  const local = useRef<ParticlesHandle>(null);
  const def = PARTICLE_DEFS[preset];

  return (
    <>
      <h1 className="m-0 mb-1.5 text-[clamp(28px,4vw,40px)] font-bold tracking-tight">Particles</h1>
      <p className="m-0 mb-6 max-w-[48rem] text-[1.0625rem] text-mute">
        One system for every effect: local to a box or over the whole screen, a burst or a
        continuous mood. Pick one, then click the stage.
      </p>

      <div className="flex flex-wrap gap-2">
        {PARTICLE_PRESETS.map((id) => (
          <Button
            key={id}
            pearl={preset === id}
            aria-pressed={preset === id}
            onClick={() => setPreset(id)}
          >
            {PARTICLE_DEFS[id].label}
          </Button>
        ))}
      </div>

      <H2>{def.label}</H2>
      <p className="m-0 mb-3 text-sm text-mute">{def.use}</p>
      <div className="flex flex-col gap-3 rounded-apds border border-line bg-panel p-5">
        <div
          className="relative h-72 cursor-crosshair overflow-hidden rounded-apds bg-[#14112e]"
          onPointerDown={(e) => local.current?.burst(e.clientX, e.clientY)}
        >
          <Particles
            ref={local}
            preset={preset}
            active={ambient}
            follow={preset === 'stardust'}
            intensity={intensity}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            pearl={ambient}
            aria-pressed={ambient}
            disabled={!def.ambient}
            icon={<Wand2 className="size-4" />}
            onClick={() => setAmbient((v) => !v)}
          >
            {ambient ? 'Stop the mood' : 'Keep it going'}
          </Button>
          <Button
            variant="primary"
            icon={done ? <Check className="size-4" /> : <PartyPopper className="size-4" />}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              particles.burst(preset, r.left + r.width / 2, r.top + r.height / 2, intensity);
              setDone(true);
              window.setTimeout(() => setDone(false), 1800);
            }}
          >
            {done ? 'Done' : 'Over the whole screen'}
          </Button>
          <label className="flex min-w-48 flex-1 items-center gap-2 text-sm text-mute">
            Amount
            <input
              type="range"
              min={0.4}
              max={2}
              step={0.1}
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="flex-1"
            />
          </label>
        </div>
      </div>
    </>
  );
}
