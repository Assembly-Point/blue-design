import { describe, expect, it } from 'vitest';
import {
  caretOnEdgeLine,
  IDLE_RECALL,
  isLeaveKey,
  nextPrompt,
  previousPrompt,
  recallOnArrow,
  sentPrompts,
} from './composerKeys';

const PROMPTS = ['third', 'second', 'first'];

function key(
  key: string,
  value: string,
  caret: number,
  extra: Partial<Record<string, boolean>> = {},
) {
  return {
    key,
    value,
    selectionStart: caret,
    selectionEnd: caret,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    shiftKey: false,
    ...extra,
  };
}

describe('caretOnEdgeLine', () => {
  it('a caret mid-text on one line is on both edges of that line', () => {
    expect(caretOnEdgeLine({ value: 'abc', selectionStart: 1, selectionEnd: 1 }, 'first')).toBe(
      true,
    );
    expect(caretOnEdgeLine({ value: 'abc', selectionStart: 1, selectionEnd: 1 }, 'last')).toBe(
      true,
    );
  });
  it('a caret on the second line of a draft is not on the first line', () => {
    const box = { value: 'a\nbc', selectionStart: 3, selectionEnd: 3 };
    expect(caretOnEdgeLine(box, 'first')).toBe(false);
    expect(caretOnEdgeLine(box, 'last')).toBe(true);
  });
  it('a selection never counts as an edge', () => {
    expect(caretOnEdgeLine({ value: 'abc', selectionStart: 0, selectionEnd: 2 }, 'first')).toBe(
      false,
    );
  });
});

/** A recall step that must exist: fails the test with a clear message instead of a non-null assertion. */
const found = <T>(value: T | null | undefined): T => {
  if (value == null) throw new Error('expected a recalled prompt');
  return value;
};

describe('recall walk', () => {
  it('Up from the first line recalls the newest prompt, then older ones, and stops at the oldest', () => {
    const one = previousPrompt(PROMPTS, IDLE_RECALL, 'draft');
    expect(one?.text).toBe('third');
    const two = previousPrompt(PROMPTS, found(one).state, 'third');
    expect(two?.text).toBe('second');
    const three = previousPrompt(PROMPTS, found(two).state, 'second');
    expect(three?.text).toBe('first');
    const stuck = previousPrompt(PROMPTS, found(three).state, 'first');
    expect(stuck?.text).toBe('first');
  });

  it('Down walks forward and finally restores the unsent draft', () => {
    const up = previousPrompt(PROMPTS, IDLE_RECALL, 'my draft');
    const back = nextPrompt(PROMPTS, found(up).state);
    expect(back).toEqual({ state: IDLE_RECALL, text: 'my draft' });
  });

  it('Down with nothing recalled is not handled', () => {
    expect(nextPrompt(PROMPTS, IDLE_RECALL)).toBeNull();
  });

  it('an empty history does nothing and does not throw', () => {
    expect(previousPrompt([], IDLE_RECALL, 'x')).toBeNull();
    expect(nextPrompt([], IDLE_RECALL)).toBeNull();
  });
});

describe('recallOnArrow', () => {
  it('ArrowUp on the first line recalls a prompt', () => {
    const step = recallOnArrow(key('ArrowUp', '', 0), PROMPTS, IDLE_RECALL);
    expect(step?.text).toBe('third');
  });

  it('ArrowUp mid-text in a second line does nothing', () => {
    expect(recallOnArrow(key('ArrowUp', 'a\nbc', 3), PROMPTS, IDLE_RECALL)).toBeNull();
  });

  it('a modified arrow keeps its normal meaning', () => {
    expect(
      recallOnArrow(key('ArrowUp', '', 0, { shiftKey: true }), PROMPTS, IDLE_RECALL),
    ).toBeNull();
  });

  it('ArrowUp with no history does nothing', () => {
    expect(recallOnArrow(key('ArrowUp', '', 0), [], IDLE_RECALL)).toBeNull();
  });
});

describe('Escape and history source', () => {
  it('only Escape hands the keyboard back', () => {
    expect(isLeaveKey('Escape')).toBe(true);
    expect(isLeaveKey('Enter')).toBe(false);
  });

  it('sentPrompts lists the person messages newest first, skipping blank ones', () => {
    const messages = [
      { role: 'user', text: 'first' },
      { role: 'assistant', text: 'answer' },
      { role: 'user', text: '   ' },
      { role: 'user', text: 'second' },
    ];
    expect(sentPrompts(messages)).toEqual(['second', 'first']);
  });
});
