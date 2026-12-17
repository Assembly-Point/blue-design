/**
 * aiMode.ts: an "ask AI" mode for the palette, opened with the "?" prefix.
 *
 * Context: when nothing matches, people want an answer, not an empty list. The palette has an
 * aiFallback prop; this file adds a real mode, so "? how do I change the language" goes to a
 * model only when the user asks for it.
 * What it implements: aiMode (the PaletteMode with prefix "?") and aiSource (a PaletteSource bound
 * to that mode that sends the query to the app's ask function).
 * Gotcha: the app supplies the ask function (its own endpoint, with its own key on the server).
 * Nothing here calls a model, and no key goes in the browser. An empty query never calls ask.
 */
import { Sparkles } from 'lucide-react';
import type { PaletteItem, PaletteMode, PaletteSource } from './logic';

export const AI_MODE_ID = 'ai';

/** The mode entry. Pass the translated label ("IA" or "AI"). */
export function aiMode(label: string): PaletteMode {
  return { id: AI_MODE_ID, prefix: '?', label, icon: Sparkles };
}

export type AskAi = (query: string, signal: AbortSignal) => Promise<PaletteItem[]>;

/** A source that only runs in the AI mode. Empty questions return nothing without calling ask. */
export function aiSource(ask: AskAi, label: string): PaletteSource {
  return {
    id: 'ai',
    label,
    mode: AI_MODE_ID,
    search: (query, signal) => (query.trim() ? ask(query.trim(), signal) : []),
  };
}
