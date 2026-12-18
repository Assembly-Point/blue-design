import { describe, expect, it } from 'vitest';
import { nodeWidth, TITLE_K } from './graphModel';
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
  it('shows the whole title on a sized card at the fit zoom', () => {
    for (const label of ['Remove duplicates', 'Retirer les doublons', 'Exporter les fichiers']) {
      expect(nodeTitle(label, TITLE_K, nodeWidth(label))).toBe(label);
    }
  });
  it('keeps the title size on screen when zoomed out', () => {
    expect(titleFontSize(0.5)).toBe(TITLE_SCREEN_PX / 0.5);
    expect(titleFontSize(1)).toBeUndefined();
  });
});
