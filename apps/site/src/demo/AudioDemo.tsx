import { AudioMixer, getAudio, useAudioEvent, useAudioSettings } from '@blue-design/audio';
import { Button, Input } from '@blue-design/ui';
import { Disc3, Mic, MicOff, Music2, Waves } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Ds } from '../farm/xray';
import { LOOP_BPM, sampleLoopUrl, setupDemoSounds } from './audioSamples';
import { BerryDrop } from './BerryDrop';
import { useFieldT } from './catalog.field';
import { Soundscapes } from './Soundscapes';

// The sound room of Ferme Bleuet: the mixer, the farm soundscapes, berries falling in a crate, a narrator
// and the interface sounds. Every control is a real feature of @blue-design/audio.

const SOUNDS = [
  'click',
  'tap',
  'hover',
  'tick',
  'type',
  'toggleOn',
  'toggleOff',
  'open',
  'close',
  'success',
  'error',
  'notify',
  'whoosh',
  'pop',
];

const NARRATION_KEYS = [
  'Demo.Audio.Narration.Welcome.Text',
  'Demo.Audio.Narration.Fader.Text',
  'Demo.Audio.Narration.Sync.Text',
] as const;

function Narration() {
  const audio = getAudio();
  const t = useFieldT();
  const tFr = useFieldT('fr');
  const tEn = useFieldT('en');
  const [speaking, setSpeaking] = useState(false);
  const [line, setLine] = useState('');
  const [fr, setFr] = useState(false);
  useAudioEvent(
    'narrator:start',
    useCallback(() => setSpeaking(true), []),
  );
  useAudioEvent(
    'narrator:end',
    useCallback(() => setSpeaking(false), []),
  );
  useAudioEvent(
    'narrator:line',
    useCallback((d: unknown) => setLine((d as { text: string }).text), []),
  );

  const narrate = () => {
    if (!audio.music.playing) audio.music.start();
    const tr = fr ? tFr : tEn;
    for (const key of NARRATION_KEYS) {
      void audio.narrator.speak(tr(key), { lang: fr ? 'fr-CA' : 'en-US' });
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="primary"
          icon={speaking ? <MicOff className="size-4" /> : <Mic className="size-4" />}
          disabled={!audio.narrator.supported}
          onClick={speaking ? () => audio.narrator.stop() : narrate}
        >
          {speaking
            ? t('Demo.Audio.Narration.Stop.Action')
            : t('Demo.Audio.Narration.Start.Action')}
        </Button>
        <label className="flex cursor-pointer items-center gap-1.5 text-xs">
          <input
            type="checkbox"
            className="accent-acc"
            checked={fr}
            onChange={(e) => setFr(e.target.checked)}
          />
          {t('Demo.Audio.Narration.French.Label')}
        </label>
      </div>
      <p className="m-0 min-h-10 text-sm text-mute" aria-live="polite">
        {audio.narrator.supported ? line : t('Demo.Audio.Narration.Unsupported.Text')}
      </p>
    </div>
  );
}

function Music() {
  const audio = getAudio();
  const s = useAudioSettings();
  const t = useFieldT();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        icon={<Disc3 className="size-4" />}
        onClick={async () => {
          await audio.music.startSample(sampleLoopUrl(), { bpm: LOOP_BPM });
          audio.update({});
        }}
      >
        {t('Demo.Audio.Music.Sample.Action', { bpm: LOOP_BPM })}
      </Button>
      <span className="text-xs text-mute">
        {t('Demo.Audio.Music.Tempo.Description', { bpm: s.bpm })}
      </span>
    </div>
  );
}

const card = 'flex flex-col gap-3 rounded-blue-design border border-line bg-panel p-5';

export default function AudioDemo() {
  const audio = getAudio();
  const t = useFieldT();
  const [uiSounds, setUiSounds] = useState(true);
  const [typed, setTyped] = useState('');
  useEffect(() => setupDemoSounds(audio), [audio]);
  useEffect(() => (uiSounds ? audio.attachDom() : undefined), [audio, uiSounds]);
  useEffect(() => () => audio.music.stop(), [audio]);

  return (
    <div className="flex flex-col gap-5">
      <h1 className="m-0 text-3xl font-bold tracking-tight">{t('Demo.Audio.Title')}</h1>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 min-[1100px]:grid-cols-2">
        <div className="flex flex-col gap-5">
          <section className={card}>
            <h2 className="m-0 text-lg font-semibold">{t('Demo.Soundscape.Title')}</h2>
            <Soundscapes />
          </section>
          <section className={card}>
            <h2 className="m-0 text-lg font-semibold">{t('Demo.Berries.Title')}</h2>
            <BerryDrop />
            <Music />
          </section>
        </div>
        <section className={card}>
          <h2 className="m-0 text-lg font-semibold">{t('Demo.Audio.Narrator.Title')}</h2>
          <Narration />
          <h2 className="m-0 mt-2 text-lg font-semibold">{t('Demo.Audio.Sounds.Title')}</h2>
          <label className="flex cursor-pointer items-center gap-1.5 text-sm">
            <input
              type="checkbox"
              className="accent-acc"
              checked={uiSounds}
              onChange={(e) => setUiSounds(e.target.checked)}
            />
            {t('Demo.Audio.Sounds.Toggle.Label')}
          </label>
          <Input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            label={t('Demo.Audio.Keys.Input.Label')}
            placeholder={t('Demo.Audio.Keys.Input.Placeholder')}
          />
          <div className="flex max-h-24 flex-wrap gap-2 overflow-auto rounded-blue-design-sm border border-line p-2">
            {SOUNDS.map((n) => (
              <Button
                key={n}
                data-sfx="off"
                icon={<Waves className="size-4" />}
                onClick={() => audio.play(n)}
              >
                {n}
              </Button>
            ))}
          </div>
          <Button
            variant="ghost"
            className="self-start"
            icon={<Music2 className="size-4" />}
            onClick={() => audio.emit('notify:success')}
          >
            {t('Demo.Audio.Sounds.Emit.Action')}
          </Button>
        </section>
      </div>

      <Ds name="AudioMixer">
        <section className={card}>
          <h2 className="m-0 text-lg font-semibold">{t('Demo.Audio.Mixer.Title')}</h2>
          <AudioMixer />
        </section>
      </Ds>
    </div>
  );
}
