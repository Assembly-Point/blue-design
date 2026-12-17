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
