/**
 * index.ts: public entry point of the assistant system (a chat panel with a provider behind it)
 *
 * Context: a Blue Design app can offer a built-in assistant: a chat panel that answers in a chosen
 * persona and tone. Apps import the assistant from '@blue-design/systems', and never from these files,
 * so the chat UI, the state and the backend can change independently.
 * What it exposes, grouped: the chat panel (AssistantUI), the offline demo provider (fake), the
 * persona settings and the system prompt they become (persona), the chat store (store), the shared
 * types (types) and the voice helpers (voice).
 * Gotcha: this file only re-exports, so importing it has no side effects.
 */
export * from './AssistantUI';
export * from './composerKeys';
export * from './fake';
export * from './http-provider';
export * from './persist';
export * from './persona';
export * from './store';
export * from './types';
export * from './voice';
