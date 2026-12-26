import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StatusPill } from './StatusPill';

afterEach(cleanup);

describe('StatusPill', () => {
  it('is a button that acts when given onClick', () => {
    const onClick = vi.fn();
    render(
      <StatusPill tone="bad" onClick={onClick}>
        Connection lost
      </StatusPill>,
    );
    fireEvent.click(screen.getByRole('button', { name: /connection lost/i }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('is plain text without onClick', () => {
    render(<StatusPill>Idle</StatusPill>);
    expect(screen.queryByRole('button')).toBeNull();
  });
});
