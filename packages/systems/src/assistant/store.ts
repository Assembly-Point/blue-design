import { createStore, type StoreApi } from 'zustand/vanilla';
import { buildSystemPrompt } from './persona';
import { type AssistantProvider, type ChatMessage, defaultPersona, type Persona } from './types';

export interface AssistantState {
  open: boolean;
  draft: string;
  busy: boolean;
  messages: ChatMessage[];
  persona: Persona;
}

export interface AssistantController {
  store: StoreApi<AssistantState>;
  send(text: string): Promise<void>;
  stop(): void;
  setPersona(p: Partial<Persona>): void;
  open(draft?: string): void;
  close(): void;
  clear(): void;
}

export function createAssistant(
  provider: AssistantProvider,
  initial: Partial<AssistantState> = {},
): AssistantController {
  const store = createStore<AssistantState>(() => ({
    open: false,
    draft: '',
    busy: false,
    messages: [],
    persona: defaultPersona,
    ...initial,
  }));
  let ac: AbortController | null = null;
  let n = 0;
  const patchLast = (id: string, f: (m: ChatMessage) => ChatMessage) =>
    store.setState((s) => ({ messages: s.messages.map((m) => (m.id === id ? f(m) : m)) }));

  return {
    store,
    async send(text) {
      const t = text.trim();
      if (!t || store.getState().busy) return;
      const aid = `a${++n}`;
      store.setState((s) => ({
        busy: true,
        draft: '',
        messages: [
          ...s.messages,
          { id: `u${n}`, role: 'user', text: t },
          { id: aid, role: 'assistant', text: '', streaming: true },
        ],
      }));
      ac = new AbortController();
      const { persona, messages } = store.getState();
      try {
        const history = messages
          .filter((m) => m.id !== aid && !m.error)
          .map((m) => ({ role: m.role, text: m.text }));
        for await (const chunk of provider.stream(
          { messages: history, system: buildSystemPrompt(persona) },
          ac.signal,
        )) {
          patchLast(aid, (m) => ({ ...m, text: m.text + chunk }));
        }
        patchLast(aid, (m) => ({ ...m, text: m.text.trimEnd(), streaming: false }));
      } catch (e) {
        patchLast(aid, (m) => ({ ...m, streaming: false, error: (e as Error).message }));
      } finally {
        ac = null;
        store.setState({ busy: false });
      }
    },
    stop() {
      ac?.abort();
    },
    setPersona(p) {
      store.setState((s) => ({ persona: { ...s.persona, ...p } }));
    },
    open(draft) {
      store.setState((s) => ({ open: true, draft: draft ?? s.draft }));
    },
    close() {
      store.setState({ open: false });
    },
    clear() {
      store.setState({ messages: [] });
    },
  };
}

/** Structural twin of the palette Command so this package needs no UI import. */
export interface AskCommand {
  id: string;
  label: string;
  hint?: string;
  run: () => void;
}

/**
 * Ctrl+K fallback: when the palette query matches no command, offer "Ask AI" which opens the dock
 * and sends the query. Pass the palette's current query; returns null for an empty query.
 */
export function askAiCommand(
  a: AssistantController,
  query: string,
  label = 'Ask AI',
): AskCommand | null {
  const q = query.trim();
  if (!q) return null;
  return {
    id: 'assistant.ask',
    label: `${label}: ${q}`,
    hint: 'AI',
    run: () => {
      a.open();
      void a.send(q);
    },
  };
}
