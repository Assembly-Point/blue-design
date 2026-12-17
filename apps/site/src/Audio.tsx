/**
 * Audio.tsx: the wiki page about sound in APDS, with a live mixer and a way to try your own sound.
 *
 * Where it lives: apps/site/src, the /audio page of the wiki. The sound engine itself is in @apds/audio.
 * Problem: developers need to know how UI sounds are chosen, mixed and turned off, and to hear
 * them before they add one to an app.
 * What it does: explains the sound model in plain words, shows the AudioMixer with the engine's
 * sources, and lets the reader fire a sound or add a custom one through getAudio.
 * Gotcha: audio starts only after a click, as every browser requires, so the first press may be the one that unlocks it.
 */
import { AudioMixer, getAudio, MicrophonePanel } from '@apds/audio';
import { useLocale } from '@apds/i18n';
import { Button } from '@apds/ui';
import { Link } from '@tanstack/react-router';
import { Music, Waves } from 'lucide-react';
import { usePagesT } from './catalog.pages';
import { H1, H2, Lead } from './Headings';
import { useSiteT } from './i18n';

const Code = ({ children }: { children: string }) => (
  <pre
    // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable code block must be reachable by keyboard
    tabIndex={0}
    className="m-0 overflow-auto rounded-apds-sm border border-line bg-panel p-3 font-mono text-xs leading-relaxed"
  >
    {children}
  </pre>
);

// The drum rack pads at the top of the page: the four UI sounds that every button and switch makes.
const SOUNDBOARD = ['click', 'tap', 'toggleOn', 'toggleOff'];

const SOUNDS = ['open', 'close', 'success', 'error', 'bounce'];

const BUSES: [string, string][] = [
  ['Main', 'The master fader after everything else.'],
  ['SFX', 'Clicks, scrolls, bounces: every sound effect.'],
  ['Music', 'Generated music (Chill, Ambient, Pulse) or a looping sample.'],
  ['Narrator', 'Spoken lines. SFX and music duck while it speaks.'],
];

const EVENTS: [string, string][] = [
  ['ui:click, ui:toggle, ui:hover', 'From attachDom(): buttons, links, switches and checkboxes.'],
  ['ui:scroll', 'One tick every 90 px scrolled, louder when you scroll fast.'],
  ['ui:type', 'Keys typed in an input or textarea.'],
  ['notify:success, notify:error, notify:info', 'Emit these from toasts and notifications.'],
  ['beat', 'Every beat while music or the metronome runs: { beat, bar, beatInBar }.'],
  ['your:event', 'engine.map("your:event", "sound") plays any sound for any event.'],
];

export function Audio() {
  const audio = getAudio();
  const { locale } = useLocale();
  const t = usePagesT();
  const site = useSiteT();
  return (
    <>
      <H1>{site('Site.Page.Audio.Title')}</H1>
      <Lead>{t('Site.Audio.Description')}</Lead>

      <H2>{t('Site.Audio.Soundboard.Title')}</H2>
      <div className="flex flex-col gap-3 rounded-apds border border-line bg-panel p-5">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {SOUNDBOARD.map((n) => (
            <Button
              key={n}
              data-sfx="off"
              className="justify-center"
              icon={<Waves className="size-4" />}
              onClick={() => audio.play(n, {})}
            >
              {n}
            </Button>
          ))}
        </div>
      </div>

      <H2>{t('Site.Audio.Try.Title')}</H2>
      <div className="flex flex-col gap-3 rounded-apds border border-line bg-panel p-5">
        <div className="flex flex-wrap gap-2">
          {SOUNDS.map((n) => (
            <Button
              key={n}
              data-sfx="off"
              icon={<Waves className="size-4" />}
              onClick={() => audio.play(n, n === 'bounce' ? { pitch: 4 } : {})}
            >
              {n}
            </Button>
          ))}
          <Button
            variant="primary"
            icon={<Music className="size-4" />}
            onClick={() => audio.emit('notify:success')}
          >
            notify:success
          </Button>
        </div>
        <AudioMixer lang={locale === 'fr' ? 'fr' : 'en'} />
      </div>

      <H2>{site('Site.Page.Microphone.Title')}</H2>
      <p className="m-0 mb-3 max-w-[48rem] text-sm text-mute">
        {site('Site.Audio.Microphone.Text')}{' '}
        <Link to="/audio/microphone" className="text-acc">
          {site('Site.Audio.Microphone.Link')}
        </Link>
      </p>
      <div className="flex flex-col gap-3 rounded-apds border border-line bg-panel p-5">
        <MicrophonePanel lang={locale === 'fr' ? 'fr' : 'en'} />
      </div>

      <H2>{t('Site.Audio.Use.Title')}</H2>
      <Code>{`import { getAudio } from '@apds/audio';

const audio = getAudio();
audio.attachDom();                    // clicks, hovers, scrolling, typing
audio.emit('notify:success');         // any event, mapped to a sound
audio.play('bounce', { pitch: 7, pan: -0.5, volume: 0.8 });

// Your own event and sound
audio.map('ball:bounce', (d) => ({ sound: 'bounce', pitch: d.pitch }));
audio.register('bounce', { samples: ['/sfx/bounce.wav'] }); // beside the synth version
await audio.loadSamples();

audio.music.start();                  // generated, on the shared beat clock
audio.narrator.speak('Welcome.', { lang: 'en-US' });
audio.update({ sync: '1/8', sfx: { send: [0.3, 0] } });`}</Code>

      <H2>{t('Site.Audio.Mixer.Title')}</H2>
      <ul className="m-0 grid gap-2 p-0">
        {BUSES.map(([name, text]) => (
          <li key={name} className="list-none text-sm">
            <b>{name}</b> <span className="text-mute">{text}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 mb-0 max-w-[48rem] text-sm text-mute">
        {t('Site.Audio.Mixer.Description')}
      </p>

      <H2>{t('Site.Audio.Generated.Title')}</H2>
      <p className="m-0 max-w-[48rem] text-sm text-mute">{t('Site.Audio.Generated.Description')}</p>

      <H2>{t('Site.Audio.Sync.Title')}</H2>
      <p className="m-0 max-w-[48rem] text-sm text-mute">{t('Site.Audio.Sync.Description')}</p>

      <H2>{t('Site.Audio.Events.Title')}</H2>
      <dl className="m-0 grid max-w-[48rem] grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        {EVENTS.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="font-mono text-xs">{k}</dt>
            <dd className="m-0 text-mute">{v}</dd>
          </div>
        ))}
      </dl>

      <H2>{t('Site.Audio.Notes.Title')}</H2>
      <p className="m-0 max-w-[48rem] text-sm text-mute">{t('Site.Audio.Notes.Description')}</p>
      <p className="m-0 mt-3 max-w-[48rem] text-sm text-mute">
        {t('Site.Audio.Demo.Label')} <a href="/design/demo/audio">{'/design/demo/audio'}</a>{' '}
        {/* i18n-ignore: url */}
      </p>
    </>
  );
}
