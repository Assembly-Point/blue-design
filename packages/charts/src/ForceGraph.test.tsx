import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ForceGraph } from './ForceGraph';

afterEach(() => vi.restoreAllMocks());

describe('ForceGraph', () => {
  it('draws its nodes once the layout has started', async () => {
    // jsdom has no layout: give the chart a width so it draws.
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 400,
      height: 320,
    } as DOMRect);
    render(
      <ForceGraph
        title="Links"
        nodes={[
          { id: 'a', label: 'Alpha' },
          { id: 'b', label: 'Beta' },
        ]}
        links={[{ source: 'a', target: 'b' }]}
      />,
    );
    expect(await screen.findByRole('button', { name: /Alpha/ })).toBeTruthy();
  });
});
