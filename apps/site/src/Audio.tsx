/**
 * Audio.tsx: the wiki page about sound in Blue Design, with a live mixer and a way to try your own sound.
 *
 * Where it lives: apps/site/src, the /audio page of the wiki. The sound engine itself is in @blue-design/audio.
 * Problem: developers need to know how UI sounds are chosen, mixed and turned off, and to hear
 * them before they add one to an app.
 * What it does: explains the sound model in plain words, shows the AudioMixer with the engine's
 * sources, and lets the reader fire a sound or add a custom one through getAudio.
 * Gotcha: audio starts only after a click, as every browser requires, so the first press may be the one that unlocks it.
 */
import { AudioMixer, getAudio, MicrophonePanel } from '@blue-design/audio';
import { useLocale } from '@blue-design/i18n';
import { Button } from '@blue-design/ui';
import { Link } from '@tanstack/react-router';
import { Music, Waves } from 'lucide-react';
import { usePagesT } from './catalog.pages';
import { useProjectT } from './catalog.project';
import type { Text } from './farm/domain';
import { Ds } from './farm/xray';
import { H1, H2, Lead } from './Headings';
import { useSiteT } from './i18n';
import { useLang } from './useLang';

const Code = ({ children }: { children: string }) => (
  <pre
    // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable code block must be reachable by keyboard
    tabIndex={0}
    className="m-0 overflow-auto rounded-blue-design-sm border border-line bg-panel p-3 font-mono text-xs leading-relaxed"
  >
    {children}
  </pre>
);

// Every sound the page can play, as drum rack pads. Plain names go to audio.play, the last one is an event.
const SOUNDBOARD = [
  'click',
  'tap',
  'toggleOn',
  'toggleOff',
  'open',
  'close',
  'success',
  'error',
  'bounce',
];

const NOTIFY_EVENT = 'notify:success';

// What each sound means on the farm. The ids are engine names and stay as they are; the caption is the chore.
const PAD_NOTE: Record<string, Text> = {
  click: { fr: 'Bouton pressé', en: 'Button pressed' },
  tap: { fr: 'Baie touchée', en: 'Berry tapped' },
  toggleOn: { fr: 'Pompe en marche', en: 'Pump on' },
  toggleOff: { fr: 'Pompe arrêtée', en: 'Pump off' },
  open: { fr: 'Barrière ouverte', en: 'Gate open' },
  close: { fr: 'Barrière fermée', en: 'Gate closed' },
  success: { fr: 'Lot approuvé', en: 'Batch approved' },
  error: { fr: 'Gel détecté', en: 'Frost detected' },
  bounce: { fr: 'Test de rebond', en: 'Bounce test' },
  'notify:success': { fr: 'Prêt à cueillir', en: 'Pick-ready' },
};

// Square pads: icon over label, a fixed 7rem so every row lines up.
const PAD =
  'size-28 min-w-0 flex-col justify-center gap-2 px-1! text-center [overflow-wrap:anywhere]';

// Bus and event names are identifiers from @blue-design/audio: only the descriptions are translated.
const BUSES = [
  ['Site.Audio.Bus.Main.Name', 'Site.Audio.Bus.Main.Text'],
  ['Site.Audio.Bus.Sfx.Name', 'Site.Audio.Bus.Sfx.Text'],
  ['Site.Audio.Bus.Music.Name', 'Site.Audio.Bus.Music.Text'],
  ['Site.Audio.Bus.Narrator.Name', 'Site.Audio.Bus.Narrator.Text'],
] as const;

const EVENTS = [
  ['ui:click, ui:toggle, ui:hover', 'Site.Audio.Event.Ui.Text'],
  ['ui:scroll', 'Site.Audio.Event.Scroll.Text'],
  ['ui:type', 'Site.Audio.Event.Type.Text'],
  ['notify:success, notify:error, notify:info', 'Site.Audio.Event.Notify.Text'],
  ['beat', 'Site.Audio.Event.Beat.Text'],
  ['your:event', 'Site.Audio.Event.Custom.Text'],
] as const;

export function Audio() {
  const audio = getAudio();
  const { locale } = useLocale();
  const t = usePagesT();
  const site = useSiteT();
  const farm = useProjectT();
  const lang = useLang();
  return (
    <>
      <H1>{site('Site.Page.Audio.Title')}</H1>
      <Lead>{farm('Site.Farm.Audio.Lead')}</Lead>

      <H2>{farm('Site.Farm.Audio.Soundboard.Title')}</H2>
      <Ds name="Button">
        <div className="grid grid-cols-[repeat(auto-fill,7rem)] justify-center gap-2 sm:justify-start rounded-blue-design border border-line bg-panel p-5">
          {SOUNDBOARD.map((n) => (
            <Button
              key={n}
              data-sfx="off"
              className={PAD}
              icon={<Waves className="size-6" />}
              onClick={() => audio.play(n, n === 'bounce' ? { pitch: 4 } : {})}
            >
              <span className="block text-center">{n}</span>
              <span className="block text-center text-xs font-normal text-mute">
                {PAD_NOTE[n]?.[lang]}
              </span>
            </Button>
          ))}
          <Button
            variant="primary"
            className={PAD}
            icon={<Music className="size-6" />}
            onClick={() => audio.emit(NOTIFY_EVENT)}
          >
            <span className="block text-center">{NOTIFY_EVENT}</span>
            <span className="block text-center text-xs font-normal opacity-80">
              {PAD_NOTE[NOTIFY_EVENT]?.[lang]}
            </span>
          </Button>
        </div>
      </Ds>

      <H2>{t('Site.Audio.Try.Title')}</H2>
      <Ds name="AudioMixer">
        <div className="flex flex-col gap-3 rounded-blue-design border border-line bg-panel p-5">
          <AudioMixer lang={locale === 'fr' ? 'fr' : 'en'} />
        </div>
      </Ds>

      <H2>{site('Site.Page.Microphone.Title')}</H2>
      <p className="m-0 mb-3 max-w-[48rem] text-sm text-mute">
        {farm('Site.Farm.Audio.Microphone.Text')}{' '}
        <Link to="/audio/microphone" className="text-acc">
          {site('Site.Audio.Microphone.Link')}
        </Link>
      </p>
      <Ds name="MicrophonePanel">
        <div className="flex flex-col gap-3 rounded-blue-design border border-line bg-panel p-5">
          <MicrophonePanel lang={locale === 'fr' ? 'fr' : 'en'} />
        </div>
      </Ds>

      <H2>{t('Site.Audio.Use.Title')}</H2>
      <Code>{`import { getAudio } from '@blue-design/audio';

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
            <b>{t(name)}</b> <span className="text-mute">{t(text)}</span>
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
            <dd className="m-0 text-mute">{t(v)}</dd>
          </div>
        ))}
      </dl>

      <H2>{t('Site.Audio.Notes.Title')}</H2>
      <p className="m-0 max-w-[48rem] text-sm text-mute">{farm('Site.Farm.Audio.Notes.Text')}</p>
      <p className="m-0 mt-3 max-w-[48rem] text-sm text-mute">
        {t('Site.Audio.Demo.Label')} <a href="/design/demo/audio">{'/design/demo/audio'}</a>{' '}
        {/* i18n-ignore: url */}
      </p>
    </>
  );
}
