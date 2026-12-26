// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { buildPanelPath, createPanelRouter, parsePanelPath } from './panel-route';
import { arrowValue, scrubbedValue, snapToStep } from './scrub-model';
import { pressGroup, slotTool } from './tool-rail-model';

describe('scrub maths', () => {
  it('snaps to the step and clamps', () => {
    expect(snapToStep(0.34, 0, 1, 0.1)).toBe(0.3);
    expect(snapToStep(99, 0, 10, 1)).toBe(10);
  });
  it('sweeps the range over 240 px, ten times slower when fine', () => {
    const base = { startValue: 0, deltaPixels: 120, min: 0, max: 100, step: 1 };
    expect(scrubbedValue(base)).toBe(50);
    expect(scrubbedValue({ ...base, fine: true })).toBe(5);
  });
  it('leaves plain arrows to the browser', () => {
    const range = { min: 0, max: 100, step: 1 };
    expect(arrowValue(5, 1, { shift: false, alt: false }, range)).toBeNull();
    expect(arrowValue(5, 1, { shift: true, alt: false }, range)).toBe(15);
    expect(arrowValue(5, -1, { shift: false, alt: true }, range)).toBe(4.9);
  });
});

describe('tool rail', () => {
  const group = {
    id: 'shapes',
    label: 'Shapes',
    tools: [
      { id: 'square', label: 'Square', icon: null },
      { id: 'star', label: 'Star', icon: null },
    ],
  };
  it('shows the last used tool', () => {
    expect(slotTool(group, 'select', new Map([['shapes', 'star']]))?.id).toBe('star');
    expect(slotTool(group, 'select', new Map())?.id).toBe('square');
  });
  it('selects first, then opens', () => {
    expect(pressGroup(group, 'select', false)).toBe('select');
    expect(pressGroup(group, 'star', false)).toBe('open');
    expect(pressGroup(group, 'star', true)).toBe('close');
  });
});

describe('panel route', () => {
  beforeEach(() => history.replaceState(null, '', '/'));

  it('parses and builds project paths', () => {
    expect(parsePanelPath('projects/new/settings')).toEqual({
      projectId: null,
      segments: ['settings'],
    });
    expect(buildPanelPath('abc', ['settings', 'about'])).toBe('projects/abc/settings/about');
    expect(buildPanelPath(null, [])).toBe('');
  });
  it('rewrites an old hash link and closes a deep link without leaving', () => {
    const router = createPanelRouter({ base: () => '/' });
    history.replaceState(null, '', '/#/projects/abc/settings');
    expect(router.read()).toEqual({ projectId: 'abc', segments: ['settings'] });
    expect(location.pathname).toBe('/projects/abc/settings');
    router.leave();
    expect(location.pathname).toBe('/');
  });
});
