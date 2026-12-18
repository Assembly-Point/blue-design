import { describe, expect, it } from 'vitest';
import { NODE_W, nodeWidth } from './graphModel';
import { nodeTitle } from './nodeTitle';

describe('nodeTitle', () => {
  it('shows the whole title on a card sized for it, whatever the language', () => {
    for (const label of [
      'Map',
      'Remove duplicates',
      'Retirer les doublons',
      'Exporter les fichiers',
    ]) {
      expect(nodeTitle(label, nodeWidth(label))).toBe(label);
    }
  });
  it('cuts a title with an ellipsis when the card is narrower than the title needs', () => {
    const t = nodeTitle('Retirer les doublons', 120);
    expect(t.endsWith('…')).toBe(true);
    expect(t.length).toBeLessThan('Retirer les doublons'.length);
  });
  it('keeps the default card width for short titles', () => {
    expect(nodeWidth('Map')).toBe(NODE_W);
  });
});
