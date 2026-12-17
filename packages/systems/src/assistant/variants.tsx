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
