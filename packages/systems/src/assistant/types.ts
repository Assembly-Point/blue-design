/**
 * types.ts: the shapes the assistant uses for messages, requests, providers and the persona
 *
 * Context: the assistant can be wired to any AI service. These types are the contract between the
 * chat UI and whichever backend answers, so the UI never needs to know which service is in use.
 * What it defines: ChatMessage (one turn, with flags for a reply still streaming or an error), the
 * AssistantRequest sent to a provider, and AssistantProvider, which is anything that can stream text
 * chunks given a request and an AbortSignal. Persona describes how the assistant speaks (tone, length,
 * reply language, name and avatar), and defaultPersona is the starting point. AVATARS lists the icon
 * keys a persona can use.
 * Gotcha: the avatar is an icon key, never an emoji, to keep the UI consistent with the design rules.
 */
export type Role = 'user' | 'assistant';
export interface ChatMessage {
  id: string;
  role: Role;
  text: string;
  /** True while tokens are still arriving. */
  streaming?: boolean;
  error?: string;
}

export interface AssistantRequest {
  messages: { role: Role; text: string }[];
  system: string;
}

/** Provider-agnostic: any backend that can stream text chunks. */
export interface AssistantProvider {
  id: string;
  name: string;
  stream(req: AssistantRequest, signal: AbortSignal): AsyncIterable<string>;
}

export type Tone = 'neutral' | 'friendly' | 'formal' | 'playful';
export type Length = 'short' | 'balanced' | 'detailed';
export type ReplyLanguage = 'auto' | 'fr' | 'en';

export interface Persona {
  tone: Tone;
  length: Length;
  language: ReplyLanguage;
  name: string;
  /** Emoji-free: an icon key from AVATARS. */
  avatar: string;
}

export const AVATARS = ['sparkles', 'bot', 'compass', 'leaf'] as const;

export const defaultPersona: Persona = {
  tone: 'friendly',
  length: 'balanced',
  language: 'auto',
  name: 'Assistant',
  avatar: 'sparkles',
};
