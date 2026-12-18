import { describe, expect, it } from 'vitest';
import { nodeTitle, TITLE_SCREEN_PX, titleFontSize } from './nodeTitle';

describe('nodeTitle', () => {
  it('keeps the full title at 100 percent zoom and above', () => {
    expect(nodeTitle('Remove duplicates', 1)).toBe('Remove duplicates');
  });
  it('cuts a long title to the node width when zoomed out', () => {
    const t = nodeTitle('Remove duplicates', 0.45);
    expect(t.endsWith('…')).toBe(true);
    expect(t.length).toBeLessThan('Remove duplicates'.length);
  });
  it('keeps the title size on screen when zoomed out', () => {
    expect(titleFontSize(0.5)).toBe(TITLE_SCREEN_PX / 0.5);
    expect(titleFontSize(1)).toBeUndefined();
  });
});
