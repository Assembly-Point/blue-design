import { BellRing } from 'lucide-react';
import { useState } from 'react';
import { useFeedbackT } from './catalog';
import { type PushPermission, pushPermission, requestPushPermission } from './push';
import { Btn, muted } from './ui';

/** Never asks on load: the browser prompt opens only from this button's click. */
export function PushPrompt({ onResult }: { onResult?: (p: PushPermission) => void }) {
  const t = useFeedbackT();
  const [state, setState] = useState<PushPermission>(pushPermission);
  if (state === 'unsupported') return <p className={`text-sm ${muted}`}>{t('pushUnsupported')}</p>;
  if (state === 'granted') return <p className={`text-sm ${muted}`}>{t('pushOn')}</p>;
  if (state === 'denied') return <p className={`text-sm ${muted}`}>{t('pushBlocked')}</p>;
  return (
    <Btn
      icon={<BellRing className="size-4" aria-hidden />}
      onClick={async () => {
        const p = await requestPushPermission();
        setState(p);
        onResult?.(p);
      }}
    >
      {t('pushTurnOn')}
    </Btn>
  );
}
