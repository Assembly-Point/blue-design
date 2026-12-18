/**
 * assistantLive.ts: builds the assistant of the live demo, wired to the Worker and to saved storage
 *
 * Context: the demo page must answer with the real assistant, not canned lines. The site is the
 * app with id 'site', so its persona and its conversation are saved under that id.
 * What it does: createSiteAssistant() creates the store with the HTTP provider (POST /design/api/ai/chat),
 * restores the saved persona and history, and writes them back after each finished reply, persona
 * change or clear. A history with a reply still streaming is not saved until the reply ends.
 * Gotcha: an empty history removes the saved key, so "clear" really clears what is kept after a reload.
 */

import type { StorageAdapter } from '@apds/core/storage';
import {
  type AssistantController,
  type AssistantProvider,
  clearHistory,
  createAssistant,
  createHttpProvider,
  loadHistory,
  loadPersona,
  saveHistory,
  savePersona,
} from '@apds/systems';

export const SITE_APP_ID = 'site';

export interface SiteAssistantOptions {
  provider?: AssistantProvider;
  adapter?: StorageAdapter;
}

export function createSiteAssistant(opts: SiteAssistantOptions = {}): AssistantController {
  const { adapter } = opts;
  const assistant = createAssistant(opts.provider ?? createHttpProvider(), {
    persona: loadPersona(SITE_APP_ID, adapter),
    messages: loadHistory(SITE_APP_ID, adapter),
  });
  assistant.store.subscribe((s, prev) => {
    if (s.persona !== prev.persona) savePersona(SITE_APP_ID, s.persona, adapter);
    if (s.messages !== prev.messages && !s.messages.some((m) => m.streaming)) {
      if (s.messages.length === 0) clearHistory(SITE_APP_ID, adapter);
      else saveHistory(SITE_APP_ID, s.messages, adapter);
    }
  });
  return assistant;
}
