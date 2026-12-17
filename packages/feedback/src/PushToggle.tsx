import { BellRing } from 'lucide-react';
import { type Lang, type MsgKey, msg, useLang } from './catalog';
import { muted } from './ui';
import { type PushStatus, usePushSubscription } from './usePushSubscription';

const STATUS_TEXT: Partial<Record<PushStatus, MsgKey>> = {
  denied: 'Feedback.PushToggle.Denied.Description',
  unsupported: 'Feedback.PushToggle.Unsupported.Description',
  unconfigured: 'Feedback.PushToggle.Unconfigured.Description',
  error: 'Feedback.PushToggle.Error',
};

/**
 * Switch for system (Web Push) notifications, for the notification settings.
 * The switch is disabled while busy and when the browser or the setup cannot allow it.
 */
export function PushToggle({
  vapidPublicKey,
  lang: forced,
}: {
  vapidPublicKey?: string;
  lang?: Lang;
}) {
  const lang = useLang(forced);
  const { status, enable, disable } = usePushSubscription(vapidPublicKey);
  const on = status === 'on';
  const locked =
    status === 'busy' ||
    status === 'unsupported' ||
    status === 'unconfigured' ||
    status === 'denied';
  const note = STATUS_TEXT[status];

  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-medium">{msg('Feedback.PushToggle.Title', lang)}</p>
        <p className={`text-sm ${muted}`}>
          {status === 'busy'
            ? msg('Feedback.PushToggle.Busy.Description', lang)
            : note
              ? msg(note, lang)
              : msg('Feedback.PushToggle.Hint.Description', lang)}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={msg('Feedback.PushToggle.Title', lang)}
        disabled={locked}
        onClick={() => (on ? disable() : enable())}
        className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md border px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ap-accent)] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <BellRing className="size-4" aria-hidden />
        {on ? msg('Feedback.PushToggle.On', lang) : msg('Feedback.PushToggle.Off', lang)}
      </button>
    </div>
  );
}
