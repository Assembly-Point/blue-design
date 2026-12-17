/**
 * PushPrompt.tsx: the button that asks for system (browser) notification permission.
 *
 * Where it lives: packages/feedback. It sits in the notification settings, next to the bell,
 * so the person can turn on alerts when they want them.
 *
 * What it gives you: <PushPrompt onResult={...} /> reads the current permission and shows the
 * right line: unsupported browser, already granted, or a button to ask. The browser prompt
 * opens only from that button's click.
 *
 * Worth knowing: never call requestPushPermission on page load. Browsers block prompts that
 * are not tied to a user gesture, and an unexpected prompt annoys people and gets refused.
 */
import { BellRing } from 'lucide-react';
import { useState } from 'react';
import { useFeedbackT } from './catalog';
import { type PushPermission, pushPermission, requestPushPermission } from './push';
import { Btn, muted } from './ui';

/** Never asks on load: the browser prompt opens only from this button's click. */
export function PushPrompt({ onResult }: { onResult?: (p: PushPermission) => void }) {
  const t = useFeedbackT();
  const [state, setState] = useState<PushPermission>(pushPermission);
  if (state === 'unsupported')
    return <p className={`text-sm ${muted}`}>{t('Feedback.PushPrompt.Unsupported.Description')}</p>;
  if (state === 'granted')
    return <p className={`text-sm ${muted}`}>{t('Feedback.PushPrompt.Granted.Description')}</p>;
  if (state === 'denied')
    return <p className={`text-sm ${muted}`}>{t('Feedback.PushPrompt.Denied.Description')}</p>;
  return (
    <Btn
      icon={<BellRing className="size-4" aria-hidden />}
      onClick={async () => {
        const p = await requestPushPermission();
        setState(p);
        onResult?.(p);
      }}
    >
      {t('Feedback.PushPrompt.TurnOn.Action')}
    </Btn>
  );
}
