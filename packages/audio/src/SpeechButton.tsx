/**
 * SpeechButton.tsx: the dictation (microphone) button and its messages, in French and English
 * It is a 44 px icon button with aria-pressed and a visible listening state (filled, gently pulsing).
 * Without browser dictation it renders no button, only a sentence saying why, so nobody meets a dead control.
 * A blocked microphone or a failed start shows a message under the button; the button stays so the person can retry.
 * speechLabels() gives every visible string of the control for one language, read from the audio catalog.
 */

import { Button } from '@blue-design/ui';
import { Mic, MicOff } from 'lucide-react';
import { detectLang, type Lang, type MsgKey, t } from './catalog';
import type { SpeechState } from './useSpeechRecognition';

export function speechLabels(lang: Lang) {
  const tr = (k: MsgKey) => t(k, lang);
  return {
    start: tr('Audio.Speech.Start.Action'),
    stop: tr('Audio.Speech.Stop.Action'),
    unsupported: tr('Audio.Speech.Unsupported.Empty'),
    denied: tr('Audio.Speech.Denied.Error'),
    failed: tr('Audio.Speech.Failed.Error'),
    reply: tr('Audio.Speech.Reply.Action'),
  };
}

export interface SpeechButtonProps {
  speech: Pick<SpeechState, 'supported' | 'listening' | 'error' | 'toggle'>;
  lang?: Lang;
}

export function SpeechButton({ speech, lang = detectLang() }: SpeechButtonProps) {
  const labels = speechLabels(lang);
  if (!speech.supported) {
    return <p className="m-0 text-sm text-mute">{labels.unsupported}</p>;
  }
  const message =
    speech.error === 'not-allowed' ? labels.denied : speech.error ? labels.failed : null;
  return (
    <>
      <Button
        variant={speech.listening ? 'primary' : 'secondary'}
        aria-pressed={speech.listening}
        aria-label={speech.listening ? labels.stop : labels.start}
        title={speech.listening ? labels.stop : labels.start}
        data-listening={speech.listening ? 'true' : undefined}
        className="size-11 min-h-11 min-w-11 p-0 motion-safe:data-[listening=true]:animate-pulse"
        icon={speech.listening ? <MicOff className="size-5" /> : <Mic className="size-5" />}
        onClick={speech.toggle}
      />
      {message && (
        <p role="alert" className="m-0 text-sm text-bad">
          {message}
        </p>
      )}
    </>
  );
}
