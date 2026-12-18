import { getAudio } from '@blue-design/audio';
import { Button, Switch } from '@blue-design/ui';
import { BellRing, CloudRain, Flower2, type LucideIcon, Wind } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Ds } from '../farm/xray';
import { SOUNDSCAPES, type Soundscape, soundscapeName } from './audioSamples';
import { useFieldT } from './catalog.field';

// The sounds of the farm: bees in the flowers, rain on the leaves, wind in the rows, and the pie timer.
// The ambient ones loop while their switch is on; each clip is replayed just before it ends.

type SoundKey = Parameters<ReturnType<typeof useFieldT>>[0];

const ITEMS: { id: Soundscape; icon: LucideIcon; label: SoundKey }[] = [
  { id: 'bees', icon: Flower2, label: 'Demo.Soundscape.Bees.Label' },
  { id: 'rain', icon: CloudRain, label: 'Demo.Soundscape.Rain.Label' },
  { id: 'wind', icon: Wind, label: 'Demo.Soundscape.Wind.Label' },
  { id: 'pie', icon: BellRing, label: 'Demo.Soundscape.Pie.Label' },
];

/** Plays a farm sound once, after its samples are decoded (the first press may come before that). */
async function playOnce(id: Soundscape): Promise<void> {
  const audio = getAudio();
  const name = soundscapeName(id);
  await audio.loadSamples([name]);
  audio.play(name, { volume: 0.9 });
}

/** Loops one clip while `on` is true; the cleanup stops the repeat when the page closes or the switch flips. */
function useLoop(id: Soundscape, on: boolean) {
  useEffect(() => {
    if (!on) return;
    void playOnce(id);
    const timer = window.setInterval(() => void playOnce(id), (SOUNDSCAPES[id].secs - 0.15) * 1000);
    return () => window.clearInterval(timer);
  }, [id, on]);
}

export function Soundscapes() {
  const t = useFieldT();
  const [on, setOn] = useState<Record<Soundscape, boolean>>({
    bees: false,
    rain: false,
    wind: false,
    pie: false,
  });
  useLoop('bees', on.bees);
  useLoop('rain', on.rain);
  useLoop('wind', on.wind);

  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {ITEMS.map(({ id, icon: Icon, label }) => (
        <li
          key={id}
          className="flex items-center gap-3 rounded-blue-design-sm border border-line px-3 py-2"
        >
          <Icon aria-hidden className="size-5 shrink-0 text-acc" />
          <span className="min-w-0 flex-1 text-sm">{t(label)}</span>
          {SOUNDSCAPES[id].loop ? (
            <Ds name="Switch">
              <Switch
                label={t('Demo.Soundscape.Loop.Label', { sound: t(label) })}
                checked={on[id]}
                onChange={(next) => setOn((prev) => ({ ...prev, [id]: next }))}
              />
            </Ds>
          ) : (
            <Button
              data-sfx="off"
              icon={<BellRing aria-hidden className="size-4" />}
              onClick={() => void playOnce(id)}
            >
              {t('Demo.Soundscape.Ring.Action')}
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
