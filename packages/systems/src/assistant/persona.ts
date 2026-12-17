/**
 * persona.ts: turns the persona settings (tone, length, reply language) into the system prompt
 *
 * Context: the person chooses how the assistant behaves in the settings: warm or formal, short or
 * detailed, French or English. The model only knows what it is told, so these choices must become
 * one clear system prompt sent with every request. This file builds that prompt.
 * What it implements: buildSystemPrompt(persona) combines a line for the name and tone, a line for the
 * answer length, a line for the reply language (auto means "the language the user writes in"; fr asks
 * for Quebec French), and a fixed rule that the model never uses em dashes, which is the house style.
 * Gotcha: an empty name falls back to "the assistant", so the prompt is never left with a blank name.
 */
import type { Persona } from './types';

const TONE = {
  neutral: 'a neutral tone',
  friendly: 'a warm, friendly tone',
  formal: 'a formal tone',
  playful: 'a light, playful tone',
};
const LENGTH = {
  short: 'Answer in one or two sentences.',
  balanced: 'Answer in a short paragraph.',
  detailed: 'Answer in detail with steps when useful.',
};
const LANG = {
  auto: 'Reply in the language the user writes in.',
  fr: 'Reply in Québec French.',
  en: 'Reply in English.',
};

/** The persona chips become the system prompt. No em dashes asked of the model either. */
export function buildSystemPrompt(p: Persona): string {
  return [
    `You are ${p.name || 'the assistant'}, using ${TONE[p.tone]}.`,
    LENGTH[p.length],
    LANG[p.language],
    'Never use em dashes.',
  ].join(' ');
}
