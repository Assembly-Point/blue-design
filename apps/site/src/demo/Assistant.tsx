import { useLang } from '@apds/commands';
import {
  assistantMessages,
  Btn,
  Composer,
  createVoice,
  envFromWindow,
  PersonaChips,
  Transcript,
  VoiceConsent,
} from '@apds/systems';
import { Trash2 } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { createSiteAssistant } from './assistantLive';

/**
 * The live assistant demo: the real chat (POST /design/api/ai/chat) with history and persona saved
 * per app. A 503 from the Worker shows a disabled, explained state instead of an error.
 */
export function Assistant() {
  const lang = useLang();
  const copy = assistantMessages[lang];
  const [assistant] = useState(() => createSiteAssistant());
  const [voice] = useState(() => createVoice(envFromWindow()));
  const { store } = assistant;
  const unavailable = useSyncExternalStore(store.subscribe, () => store.getState().unavailable);
  const hasMessages = useSyncExternalStore(
    store.subscribe,
    () => store.getState().messages.length > 0,
  );

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="m-0 mb-1.5 text-[clamp(28px,4vw,40px)] font-bold tracking-tight">
            Assistant
          </h1>
        </div>
        <Btn
          aria-label={copy['Assistant.History.Clear.Label']}
          icon={<Trash2 size={16} />}
          disabled={!hasMessages}
          onClick={() => assistant.clear()}
        />
      </div>

      {unavailable && (
        <section role="status" className="rounded-apds border border-line bg-panel p-4">
          <strong className="block">{copy['Assistant.Unavailable.Title']}</strong>
          <p className="m-0 mt-1 text-sm text-mute">
            {copy['Assistant.Unavailable.Description']}
          </p>
        </section>
      )}

      <div className="flex min-h-40 flex-col gap-3">
        <Transcript assistant={assistant} voice={voice} lang={lang} />
      </div>

      {!unavailable && <Composer assistant={assistant} voice={voice} lang={lang} />}

      <PersonaChips assistant={assistant} lang={lang} />
      {voice.load !== 'unsupported' && <VoiceConsent voice={voice} lang={lang} />}
    </div>
  );
}
