/**
 * variants.tsx: the assistant's design options (dock, rail, persona chips, voice consent) for the gallery
 *
 * Context: the team compares the assistant's looks side by side and votes on them in the Vetos page.
 * Each look needs a live example that the gallery can render with no real AI service behind it, so
 * every demo here uses the offline fake provider (see fake.ts) and a fake speech environment.
 * What it implements: three assistant controllers, each opened in one look (the dock and the rail
 * start open, the chips start closed). Their VariantMeta entries pair each look with a short name and
 * note. The voice demo drives a fake speech environment, so the consent screen can be seen without a
 * microphone.
 * Gotcha: the demos hold their own state, so a reviewer's clicks here never reach a real conversation.
 */
import type { VariantMeta } from '../kit';
import { AssistantDock, AssistantRail, PersonaChips, VoiceConsent } from './AssistantUI';
import { createFakeProvider } from './fake';
import { createAssistant } from './store';
import { createVoice, envFromWindow } from './voice';

const dock = createAssistant(createFakeProvider(), { open: true });
const rail = createAssistant(createFakeProvider(), { open: true });
const chips = createAssistant(createFakeProvider());
const fakeEnv = {
  SpeechRecognition: class {} as never,
  speechSynthesis: { speak() {}, cancel() {} },
  Utterance: class {
    lang = '';
  } as never,
};
const voiceDemo = createVoice(
  typeof window === 'undefined' ? fakeEnv : envFromWindow(),
  (p) =>
    new Promise((r) => {
      let n = 0;
      const t = setInterval(() => {
        n += 20;
        p(n);
        if (n >= 100) {
          clearInterval(t);
          r();
        }
      }, 120);
    }),
);

export const assistantVariants: VariantMeta[] = [
  {
    id: 'assistant-dock',
    component: 'AssistantDock',
    name: 'Bottom dock',
    note: 'Frosted bar over the app; folds to one line.',
    render: () => (
      <div style={{ minHeight: 320, position: 'relative' }}>
        <AssistantDock assistant={dock} />
      </div>
    ),
  },
  {
    id: 'assistant-rail',
    component: 'AssistantDock',
    name: 'Side rail',
    note: 'Panel with persona and voice settings folded in.',
    render: () => <AssistantRail assistant={rail} voice={voiceDemo} />,
  },
  {
    id: 'assistant-persona',
    component: 'PersonaChips',
    name: 'Persona chips',
    note: 'Tone, length, language, name and avatar as chips.',
    render: () => <PersonaChips assistant={chips} />,
  },
  {
    id: 'assistant-voice',
    component: 'VoiceConsent',
    name: 'Voice consent',
    note: 'Explicit opt-in with load progress; feature-detected.',
    render: () => <VoiceConsent voice={voiceDemo} />,
  },
];
