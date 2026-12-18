import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { NodeSheet } from './NodeSheet';

describe('NodeSheet', () => {
  it('renders nothing while closed', () => {
    render(
      <NodeSheet open={false} title="Props" onClose={() => {}}>
        <p>Contenu</p>
      </NodeSheet>,
    );
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('shows its content while open and closes on the close button', () => {
    const onClose = vi.fn();
    render(
      <NodeSheet open title="Props" onClose={onClose}>
        <p>Contenu</p>
      </NodeSheet>,
    );
    expect(screen.getByRole('dialog', { name: 'Props' })).toBeTruthy();
    expect(screen.getByText('Contenu')).toBeTruthy();
    fireEvent.click(screen.getByRole('button'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes on Escape', () => {
    const onClose = vi.fn();
    render(
      <NodeSheet open title="Props" onClose={onClose}>
        <p>Contenu</p>
      </NodeSheet>,
    );
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('moves focus into the sheet on open', () => {
    render(
      <NodeSheet open title="Props" onClose={() => {}}>
        <p>Contenu</p>
      </NodeSheet>,
    );
    expect(document.activeElement).toBe(screen.getByRole('button'));
  });
});
