import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Alert } from './Alert';

describe('Alert', () => {
  it('announces a danger alert at once and an info alert politely', () => {
    const { unmount } = render(<Alert tone="danger">Lost connection</Alert>);
    expect(screen.getByRole('alert').textContent).toContain('Lost connection');
    unmount();
    render(<Alert tone="info">Saved</Alert>);
    expect(screen.getByRole('status').textContent).toContain('Saved');
  });
});
