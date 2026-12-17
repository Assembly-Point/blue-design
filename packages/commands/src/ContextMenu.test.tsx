import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Copy, Scissors, Trash2 } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { FloatingMenu } from './ContextMenu';

const items = (run = vi.fn()) => [
  { id: 'copy', label: 'Copy', icon: Copy, run: () => run('copy') },
  { id: 'cut', label: 'Cut', icon: Scissors, disabled: true, run: () => run('cut') },
  { id: 'del', label: 'Delete', icon: Trash2, danger: true, run: () => run('del') },
];

describe('ContextMenu', () => {
  it('moves focus into the menu on open and keeps it inside while arrowing, skipping disabled rows', async () => {
    const user = userEvent.setup();
    render(<FloatingMenu open x={10} y={10} onClose={() => {}} items={items()} title="Row" />);
    const rows = screen.getAllByRole('menuitem');
    expect(document.activeElement).toBe(rows[0]);
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(rows[2]);
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(rows[0]);
    await user.keyboard('{End}');
    expect(document.activeElement).toBe(rows[2]);
    await user.keyboard('{Home}');
    expect(document.activeElement).toBe(rows[0]);
  });

  it('Tab does not leave the menu: it closes it instead of moving focus out', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<FloatingMenu open x={0} y={0} onClose={onClose} items={items()} />);
    await user.tab();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes on Escape and gives focus back to the opener', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    const opener = document.createElement('button');
    document.body.append(opener);
    const { rerender } = render(
      <FloatingMenu open x={0} y={0} onClose={onClose} opener={opener} items={items()} />,
    );
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
    rerender(
      <FloatingMenu open={false} x={0} y={0} onClose={onClose} opener={opener} items={items()} />,
    );
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });

  it('runs the chosen action and closes, and ignores a disabled row', async () => {
    const run = vi.fn();
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<FloatingMenu open x={0} y={0} onClose={onClose} items={items(run)} />);
    await user.click(screen.getByRole('menuitem', { name: /Cut/ }));
    expect(run).not.toHaveBeenCalled();
    await user.click(screen.getByRole('menuitem', { name: /Delete/ }));
    expect(run).toHaveBeenCalledWith('del');
    expect(onClose).toHaveBeenCalled();
  });
});
