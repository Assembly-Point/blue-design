import { BellRing } from 'lucide-react';
import { useState } from 'react';
import { type PushPermission, pushPermission, requestPushPermission } from './push';
import { Btn, muted } from './ui';

/** Never asks on load: the browser prompt opens only from this button's click. */
export function PushPrompt({ onResult }: { onResult?: (p: PushPermission) => void }) {
  const [state, setState] = useState<PushPermission>(pushPermission);
  if (state === 'unsupported')
    return <p className={`text-sm ${muted}`}>This browser cannot show system notifications.</p>;
  if (state === 'granted')
    return <p className={`text-sm ${muted}`}>System notifications are on.</p>;
  if (state === 'denied')
    return (
      <p className={`text-sm ${muted}`}>
        Notifications are blocked. Allow them in the browser site settings.
      </p>
    );
  return (
    <Btn
      icon={<BellRing className="size-4" aria-hidden />}
      onClick={async () => {
        const p = await requestPushPermission();
        setState(p);
        onResult?.(p);
      }}
    >
      Turn on system notifications
    </Btn>
  );
}
