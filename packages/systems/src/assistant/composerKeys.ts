/**
 * composerKeys.ts: keyboard rules of the assistant message box, as pure functions
 *
 * Context: the message box is a single-line input, but a draft can still hold line breaks (pasted
 * text), so Up and Down only leave the box from the first or last line, as in the chat box of Folding.
 * What it implements: caretOnEdgeLine (is the caret on the first or last line), the prompt recall walk
 * (Up goes back through the messages the person sent, Down walks forward and finally restores the
 * unsent draft), and the Escape rule that hands the keyboard back to the app.
 * Gotcha: a selection never counts as an edge, so Up moves the selection instead of recalling a message.
 * The functions never touch the DOM: AssistantUI.tsx applies the decision to the input.
 */

/** Which end of the text the caret must be on for Up or Down to leave the box. */
export type CaretEdge = 'first' | 'last';

/** The part of a text box the rules read; a real input or textarea satisfies it. */
export interface CaretFacts {
  value: string;
  selectionStart: number | null;
  selectionEnd: number | null;
}

/** Where the walk is: null while the draft is shown, else the index of the recalled prompt (0 = newest). */
export interface RecallState {
  index: number | null;
  draft: string;
}

export const IDLE_RECALL: RecallState = { index: null, draft: '' };

export function caretOnEdgeLine(box: CaretFacts, edge: CaretEdge): boolean {
  const start = box.selectionStart ?? 0;
  const end = box.selectionEnd ?? 0;
  if (start !== end) return false;
  return edge === 'first'
    ? !box.value.slice(0, start).includes('\n')
    : !box.value.slice(start).includes('\n');
}

/** A recall step: the new walk state and the text to show in the box. */
export interface RecallStep {
  state: RecallState;
  text: string;
}

/**
 * Up: step back to the previous prompt. The first step remembers the draft so Down can restore it.
 * The oldest prompt stays on screen when there is nothing older. Null when there is nothing to recall.
 */
export function previousPrompt(
  prompts: readonly string[],
  state: RecallState,
  draft: string,
): RecallStep | null {
  if (prompts.length === 0) return null;
  const index = state.index === null ? 0 : Math.min(state.index + 1, prompts.length - 1);
  const text = prompts[index];
  if (text === undefined) return null;
  return { state: { index, draft: state.index === null ? draft : state.draft }, text };
}

/**
 * Down: step forward to a newer prompt, and past the newest one back to the unsent draft.
 * Null when no prompt is being recalled, so the key keeps its normal meaning.
 */
export function nextPrompt(prompts: readonly string[], state: RecallState): RecallStep | null {
  if (state.index === null) return null;
  if (state.index === 0) return { state: IDLE_RECALL, text: state.draft };
  const index = Math.min(state.index - 1, prompts.length - 1);
  const text = prompts[index];
  if (text === undefined) return null;
  return { state: { index, draft: state.draft }, text };
}

export interface RecallKeyFacts extends CaretFacts {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
}

/**
 * Decides what Up or Down does in the box. Returns null when the key is not for recall (a modified key,
 * the caret not on the edge line, or nothing to recall), so the caller leaves the key alone.
 */
export function recallOnArrow(
  facts: RecallKeyFacts,
  prompts: readonly string[],
  state: RecallState,
): RecallStep | null {
  if (facts.ctrlKey || facts.metaKey || facts.altKey || facts.shiftKey) return null;
  if (facts.key === 'ArrowUp' && caretOnEdgeLine(facts, 'first')) {
    return previousPrompt(prompts, state, facts.value);
  }
  if (facts.key === 'ArrowDown' && caretOnEdgeLine(facts, 'last')) {
    return nextPrompt(prompts, state);
  }
  return null;
}

/** Escape hands the keyboard back to the app, so Ctrl+Z and the view shortcuts act again. */
export function isLeaveKey(key: string): boolean {
  return key === 'Escape';
}

/** The prompts the person sent, newest first, which is the order the recall walk uses. */
export function sentPrompts(messages: readonly { role: string; text: string }[]): string[] {
  return messages
    .filter((m) => m.role === 'user' && m.text.trim() !== '')
    .map((m) => m.text)
    .reverse();
}
