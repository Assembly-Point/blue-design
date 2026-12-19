import { describe, expect, it } from 'vitest';
import { placeBeside, placeFloating } from './placement';

const view = { width: 1280, height: 800 };

describe('placeBeside', () => {
  it('keeps a popover from a left-hand drawer inside the left edge', () => {
    const p = placeBeside({ left: 100, top: 573, right: 140, bottom: 613 }, view, 384);
    expect(p.left).toBe(8);
    expect(p.width).toBe(384);
    expect(p.bottom).toBe(800 - 573 + 8);
    expect(p.top).toBeUndefined();
  });

  it('aligns the right edge with a button in a top-right header', () => {
    const p = placeBeside({ left: 1200, top: 20, right: 1240, bottom: 60 }, view, 384);
    expect(p.left).toBe(1240 - 384);
    expect(p.top).toBe(68);
    expect(p.bottom).toBeUndefined();
  });

  it('never exceeds a narrow phone viewport', () => {
    const p = placeBeside(
      { left: 300, top: 20, right: 340, bottom: 60 },
      { width: 360, height: 640 },
      384,
    );
    expect(p.width).toBe(344);
    expect(p.left).toBe(8);
  });

  it('limits the height to the space on the chosen side', () => {
    const p = placeBeside({ left: 100, top: 300, right: 140, bottom: 340 }, view, 384);
    expect(p.top).toBe(348);
    expect(p.maxHeight).toBe(800 - 340 - 16);
  });
});

describe('placeFloating', () => {
  const box = { width: 200, height: 100 };
  const anchor = { left: 100, top: 300, right: 140, bottom: 340 };

  it('opens below the anchor when the preferred side has room', () => {
    const p = placeFloating(anchor, view, box, 'bottom');
    expect(p.side).toBe('bottom');
    expect(p.top).toBe(346);
    expect(p.left).toBe(100);
  });

  it('flips above when there is no room below', () => {
    const low = { left: 100, top: 740, right: 140, bottom: 780 };
    const p = placeFloating(low, view, box, 'bottom');
    expect(p.side).toBe('top');
    expect(p.top).toBe(740 - 6 - 100);
  });

  it('keeps the preferred side when neither side fits better', () => {
    const p = placeFloating(
      anchor,
      { width: 1280, height: 400 },
      { width: 200, height: 390 },
      'top',
    );
    expect(p.side).toBe('top');
  });

  it('centres on the anchor and clamps to the viewport edge', () => {
    const p = placeFloating(
      { left: 0, top: 300, right: 20, bottom: 320 },
      view,
      box,
      'top',
      'center',
    );
    expect(p.left).toBe(8);
    const q = placeFloating(anchor, view, box, 'top', 'center');
    expect(q.left).toBe(120 - 100);
  });
});
