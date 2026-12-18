import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { EconomyButton } from './EconomyBadge';

afterEach(() => {
  document.body.style.overflow = '';
});

function openPanel() {
  render(<EconomyButton />);
  fireEvent.click(
    screen.getByRole('button', { name: /adaptive performance|performance adaptative/i }),
  );
  return screen.getByRole('dialog');
}

describe('EconomyButton window', () => {
  it('opens a modal dialog outside the header, in the page body', () => {
    const dialog = openPanel();
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.closest('.blue-design-adp__layer')?.parentElement).toBe(document.body);
  });

  it('stops the page behind from scrolling while open, and restores it on close', () => {
    document.body.style.overflow = 'auto';
    openPanel();
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.click(screen.getByRole('button', { name: /^(close|fermer)$/i }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.body.style.overflow).toBe('auto');
  });

  it('closes with Escape', () => {
    openPanel();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('closes when the backdrop is clicked', () => {
    openPanel();
    const scrim = document.querySelector('.blue-design-adp__scrim');
    expect(scrim).not.toBeNull();
    fireEvent.click(scrim as Element);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
