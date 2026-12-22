import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Kbd } from './MenuList';

const down = (name: string) => screen.getByText(name).dataset.down;

describe('Kbd', () => {
  it('lights each key while it is held and lets go on release or blur', () => {
    render(<Kbd combo="mod+k" />);
    fireEvent.keyDown(window, { key: 'Control' });
    expect(down('Ctrl')).toBe('true');
    expect(down('K')).toBeUndefined();
    fireEvent.keyDown(window, { key: 'k' });
    expect(down('K')).toBe('true');
    fireEvent.keyUp(window, { key: 'k' });
    expect(down('K')).toBeUndefined();
    fireEvent.blur(window);
    expect(down('Ctrl')).toBeUndefined();
  });
});
