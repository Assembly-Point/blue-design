import { describe, expect, it } from 'vitest';
import { placeBeside } from './placement';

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
