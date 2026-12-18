/**
 * assistantReply.ts: the rule-based answer of the graph assistant's prompt box, as a pure function.
 *
 * Context: NodeAssistant sends each prompt here. No model and no network: the prompt is folded (accents
 * and case ignored) and matched against a few words per action, in French and English.
 * What it implements: answerPrompt maps a prompt to the action the app runs (or null) and the catalog
 * key of the reply. The component translates the key, so the reply follows the page language.
 * Gotcha: an unknown prompt answers with the help key and no action, so the chips show what works.
 */
import type { ChartsMsgKey } from './catalog';

export type AssistantAction = 'problems' | 'tidy' | 'run' | 'undo' | 'history';

export interface AssistantReply {
  /** What the app must do for this prompt, or null when the prompt only gets a text answer. */
  action: AssistantAction | null;
  /** Catalog key of the text shown in the message list. */
  key: ChartsMsgKey;
}

const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Words that select each action, in the order they are tried (folded, no accents). */
const RULES: { action: AssistantAction; words: RegExp; key: ChartsMsgKey }[] = [
  {
    action: 'problems',
    words: /\b(probleme|problemes|problem|problems|erreur|erreurs|error|errors|issue|issues)\b/,
    key: 'Charts.NodeEditor.Assistant.Reply.Problems',
  },
  {
    action: 'tidy',
    words: /\b(ranger|range|rangez|tidy|organiser|organise|organize|arranger|arrange)\b/,
    key: 'Charts.NodeEditor.Assistant.Reply.Tidy',
  },
  {
    action: 'run',
    words: /\b(lancer|lance|lancez|executer|execute|run|demarrer)\b/,
    key: 'Charts.NodeEditor.Assistant.Reply.Run',
  },
  {
    action: 'undo',
    words: /\b(annuler|annule|annulez|undo|revert)\b/,
    key: 'Charts.NodeEditor.Assistant.Reply.Undo',
  },
  {
    action: 'history',
    words: /\b(historique|history)\b/,
    key: 'Charts.NodeEditor.Assistant.Reply.History',
  },
];

export function answerPrompt(prompt: string): AssistantReply {
  const text = fold(prompt);
  const hit = RULES.find((r) => r.words.test(text));
  if (!hit) return { action: null, key: 'Charts.NodeEditor.Assistant.Reply.Help' };
  return { action: hit.action, key: hit.key };
}
