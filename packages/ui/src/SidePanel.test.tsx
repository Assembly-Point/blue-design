import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { SidePanel, type SidePanelNode } from './SidePanel';

const tree: SidePanelNode[] = [
  {
    id: 'screens',
    label: 'Screens',
    children: [{ id: '/demo/3d', label: 'Three D', href: '/demo/3d' }],
  },
];

describe('SidePanel with defaultClosed', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts with every section folded, and opens one on click', () => {
    render(<SidePanel id="test-closed" nodes={tree} defaultClosed />);
    expect(screen.queryByText('Three D')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Screens' }));
    expect(screen.getByText('Three D')).toBeTruthy();
  });

  it('starts open when defaultClosed is not set', () => {
    render(<SidePanel id="test-open" nodes={tree} />);
    expect(screen.getByText('Three D')).toBeTruthy();
  });
});
