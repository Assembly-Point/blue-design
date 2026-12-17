import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Dialog } from './Dialog';

const dialog = () => document.querySelector('dialog') as HTMLDialogElement;

describe('Dialog', () => {
  it('opens as a modal with the title as its accessible name', () => {
    render(
      <Dialog open onClose={() => {}} title="Delete project" closeLabel="Close">
        Sure?
      </Dialog>,
    );
    expect(dialog().hasAttribute('open')).toBe(true);
    expect(screen.getByRole('dialog', { name: 'Delete project' })).toBeTruthy();
  });

  it('reports a dismissal when the browser closes it (Escape fires cancel then close)', () => {
    const onClose = vi.fn();
    render(
      <Dialog open onClose={onClose} title="T">
        body
      </Dialog>,
    );
    fireEvent.keyDown(dialog(), { key: 'Escape' });
    dialog().close();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not report a dismissal when the parent closes it with the open prop', () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Dialog open onClose={onClose} title="T">
        body
      </Dialog>,
    );
    rerender(
      <Dialog open={false} onClose={onClose} title="T">
        body
      </Dialog>,
    );
    expect(dialog().hasAttribute('open')).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('the close button dismisses it', () => {
    const onClose = vi.fn();
    render(
      <Dialog open onClose={onClose} title="T" closeLabel="Fermer">
        body
      </Dialog>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(onClose).toHaveBeenCalled();
  });
});
