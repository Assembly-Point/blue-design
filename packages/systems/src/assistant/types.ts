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
