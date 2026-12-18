/**
 * Microphone.tsx: the /audio/microphone page, the microphone that records voice notes for the field journal.
 *
 * Where it lives: apps/site/src, a sub page of Audio. The engine side is MicInput in @blue-design/audio.
 * What it does: shows the live microphone panel and, under it, the same mixer as the Audio page, so the
 * main meter and the spectrogram show the loopback arriving at the master.
 * Gotcha: the browser asks for permission on the first press of the button, and the loopback starts off.
 */
import { AudioMixer, MicrophonePanel } from '@blue-design/audio';
import { useLocale } from '@blue-design/i18n';
import { useProjectT } from './catalog.project';
import { Ds } from './farm/xray';
import { H1, H2, Lead } from './Headings';
import { useSiteT } from './i18n';

export function Microphone() {
  const t = useSiteT();
  const farm = useProjectT();
  const { locale } = useLocale();
  const lang = locale === 'fr' ? 'fr' : 'en';
  return (
    <>
      <H1>{t('Site.Page.Microphone.Title')}</H1>
      <Lead>{farm('Site.Farm.Microphone.Lead')}</Lead>
      <Ds name="MicrophonePanel">
        <div className="flex flex-col gap-3 rounded-blue-design border border-line bg-panel p-5">
          <MicrophonePanel lang={lang} />
        </div>
      </Ds>
      <H2>{t('Site.Microphone.Master.Title')}</H2>
      <p className="m-0 mb-3 max-w-[48rem] text-sm text-mute">{t('Site.Microphone.Master.Text')}</p>
      <Ds name="AudioMixer">
        <div className="rounded-blue-design border border-line bg-panel p-5">
          <AudioMixer lang={lang} />
        </div>
      </Ds>
    </>
  );
}
