import { memoryAdapter, setDefaultAdapter } from '@blue-design/core/storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ColorPicker } from './ColorPicker';
import { PALETTE_SUGGESTIONS } from './colorMaths';
import { loadRecentColours } from './colorRecents';

const START = PALETTE_SUGGESTIONS[2] ?? '';
const PICKED = PALETTE_SUGGESTIONS[6] ?? '';
const openPicker = () => fireEvent.click(screen.getByRole('button', { name: /Couleur du texte/ }));
const eyedropperButton = () => screen.queryByRole('button', { name: /à l’écran|from the screen/ });

describe('ColorPicker eyedropper', () => {
  afterEach(() => {
    delete (window as unknown as { EyeDropper?: unknown }).EyeDropper;
  });

  it('hides the eyedropper when the browser has no EyeDropper', () => {
    render(<ColorPicker value={START} onChange={() => {}} label="Couleur du texte" />);
    openPicker();
    expect(eyedropperButton()).toBeNull();
  });

  it('reports the picked screen colour through onChange', async () => {
    (window as unknown as { EyeDropper: unknown }).EyeDropper = class {
      async open() {
        return { sRGBHex: PICKED.toUpperCase() };
      }
    };
    const onChange = vi.fn();
    render(<ColorPicker value={START} onChange={onChange} label="Couleur du texte" />);
    openPicker();
    fireEvent.click(eyedropperButton() as HTMLElement);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(PICKED));
  });
});

describe('ColorPicker recent colours', () => {
  beforeEach(() => {
    setDefaultAdapter(memoryAdapter());
  });

  it('remembers the colour picked in this opening once the popover closes', () => {
    render(<ColorPicker value={START} onChange={() => {}} label="Couleur du texte" id="text" />);
    openPicker();
    fireEvent.click(screen.getByRole('button', { name: new RegExp(PICKED) }));
    fireEvent.keyDown(screen.getByRole('dialog', { name: 'Couleur du texte' }), {
      key: 'Escape',
    });
    expect(loadRecentColours('text')).toEqual([PICKED]);
  });

  it('remembers the colour when the trigger button closes the popover', () => {
    render(<ColorPicker value={START} onChange={() => {}} label="Couleur du texte" id="toggle" />);
    openPicker();
    fireEvent.click(screen.getByRole('button', { name: new RegExp(PICKED) }));
    openPicker();
    expect(loadRecentColours('toggle')).toEqual([PICKED]);
  });

  it('saves nothing when the popover closes without a change', () => {
    render(<ColorPicker value={START} onChange={() => {}} label="Couleur du texte" id="quiet" />);
    openPicker();
    fireEvent.keyDown(screen.getByRole('dialog', { name: 'Couleur du texte' }), {
      key: 'Escape',
    });
    expect(loadRecentColours('quiet')).toEqual([]);
  });
});
