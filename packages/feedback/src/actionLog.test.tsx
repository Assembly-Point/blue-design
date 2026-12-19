// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { createActionLog, describeControl, watchClicks } from './actionLog';

describe('watchClicks', () => {
  it('records a click on a control by its label, not on plain text, and stops when disposed', () => {
    document.body.innerHTML =
      '<button aria-label="Save list"><span id="inner">icon</span></button><p id="text">hello</p>';
    const log = createActionLog(10, () => new Date('2026-12-11T10:00:00Z'));
    const stop = watchClicks(log);

    document.getElementById('inner')?.click();
    document.getElementById('text')?.click();
    expect(log.list()).toEqual(['10:00:00 click button "Save list"']);

    stop();
    document.querySelector('button')?.click();
    expect(log.list()).toHaveLength(1);
  });

  it('names a control by aria-label, then text, then id', () => {
    document.body.innerHTML = '<a href="/x">  Go   home </a><input id="q">';
    expect(describeControl(document.querySelector('a') as Element)).toBe('click a "Go home"');
    expect(describeControl(document.querySelector('input') as Element)).toBe('click input "q"');
  });
});
