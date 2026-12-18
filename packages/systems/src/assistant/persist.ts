/**
 * persist.ts: keeps the assistant's persona and chat history per app, in the storage layer
 *
 * Context: each app that embeds the assistant has its own tone and its own conversation, so every key
 * is namespaced by the app id (assistant.persona.<appId>, assistant.history.<appId>). Values go through
 * @blue-design/core/storage, so they follow the same quota and export rules as the rest of the data.
 * What it implements: loadPersona / savePersona, loadHistory / saveHistory (bounded to the last
 * MAX_HISTORY messages, streaming flags stripped) and clearHistory. A corrupt value reads as empty
 * instead of breaking the page.
 * Gotcha: history is trimmed on save, not on load, so an old, longer value is still read safely.
 */
import { localAdapter, type StorageAdapter } from '@blue-design/core/storage';
import type { ChatMessage, Persona } from './types';
import { defaultPersona } from './types';

export const MAX_HISTORY = 40;

const personaKey = (appId: string) => `assistant.persona.${appId}`;
const historyKey = (appId: string) => `assistant.history.${appId}`;

function read<T>(adapter: StorageAdapter, key: string): T | undefined {
  const raw = adapter.getItem(key);
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return undefined;
  }
}

export function loadPersona(appId: string, adapter: StorageAdapter = localAdapter()): Persona {
  const saved = read<Partial<Persona>>(adapter, personaKey(appId));
  return { ...defaultPersona, ...saved };
}

export function savePersona(
  appId: string,
  persona: Persona,
  adapter: StorageAdapter = localAdapter(),
): boolean {
  return adapter.setItem(personaKey(appId), JSON.stringify(persona)) !== false;
}

export function loadHistory(
  appId: string,
  adapter: StorageAdapter = localAdapter(),
): ChatMessage[] {
  const saved = read<ChatMessage[]>(adapter, historyKey(appId));
  return Array.isArray(saved) ? saved.filter((m) => !m.streaming).slice(-MAX_HISTORY) : [];
}

export function saveHistory(
  appId: string,
  messages: ChatMessage[],
  adapter: StorageAdapter = localAdapter(),
): boolean {
  const bounded = messages
    .filter((m) => !m.streaming)
    .slice(-MAX_HISTORY)
    .map(({ streaming: _s, ...m }) => m);
  return adapter.setItem(historyKey(appId), JSON.stringify(bounded)) !== false;
}

export function clearHistory(appId: string, adapter: StorageAdapter = localAdapter()): void {
  adapter.removeItem(historyKey(appId));
}
