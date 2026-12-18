/**
 * AiPalette.tsx: wires the palette's AI mode ("?" prefix) to POST /design/api/ai/ask.
 * The palette sends its own commands as {id, label}, the Worker picks one id, and this file turns
 * that answer into a palette row. Choosing the row opens a preview dialog first, so nothing runs
 * until the person presses Run. A 503 from the Worker becomes a disabled row, not an error.
 * Gotcha: the key lives only on the Worker. This file never sees it.
 */
import type { AskAi, PaletteItem } from '@blue-design/commands';

export interface AiPreview {
  label: string;
  explanation: string;
  run: () => void;
}

export interface AiStrings {
  disabled: string;
  disabledHint: string;
  error: string;
}

/** Builds the AskAi function for aiSource. commands is the palette list the model may pick from. */
export function makeAiAsk(
  commands: PaletteItem[],
  preview: (p: AiPreview) => void,
  s: AiStrings,
): AskAi {
  return async (query, signal) => {
    const list = commands.map((c) => ({ id: c.id, label: c.label }));
    let res: Response;
    try {
      res = await fetch('/design/api/ai/ask', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ query, commands: list.slice(0, 300) }),
        signal,
      });
    } catch {
      if (signal.aborted) return [];
      return [{ id: 'ai:error', label: s.error, run: () => {} }];
    }
    if (res.status === 503) {
      return [{ id: 'ai:disabled', label: s.disabled, hint: s.disabledHint, run: () => {} }];
    }
    if (!res.ok) return [{ id: 'ai:error', label: s.error, run: () => {} }];
    const answer = (await res.json().catch(() => null)) as {
      id: string | null;
      explanation: string;
    } | null;
    const target = answer?.id ? commands.find((c) => c.id === answer.id) : undefined;
    if (!answer || !target) return [{ id: 'ai:none', label: s.error, run: () => {} }];
    return [
      {
        id: `ai:${target.id}`,
        label: target.label,
        icon: target.icon,
        hint: answer.explanation,
        run: () =>
          preview({ label: target.label, explanation: answer.explanation, run: target.run }),
      },
    ];
  };
}
