import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createSaveManager } from './manager';
import { HistoryList } from './SaveUI';

describe('HistoryList', () => {
  it('shows local and server versions newest first, restoring only local ones', async () => {
    const manager = createSaveManager({ targets: [], now: () => 1000 });
    await manager.save({ id: 'demo-items', name: 'demo-items', data: '[1]', updatedAt: 1000 });
    const onRestore = vi.fn();
    render(
      <HistoryList
        manager={manager}
        lang="en"
        onRestore={onRestore}
        remote={[{ id: 'r1', savedAt: 500, size: 9 }]}
      />,
    );

    const [local, server] = screen.getAllByRole('listitem') as HTMLElement[];
    expect(local && server).toBeTruthy();
    expect(within(local as HTMLElement).getByText(/this device/)).toBeTruthy();
    expect(within(server as HTMLElement).getByText(/server/)).toBeTruthy();
    expect(within(server as HTMLElement).queryByRole('button')).toBeNull();

    fireEvent.click(within(local as HTMLElement).getByRole('button', { name: 'Restore' }));
    expect(onRestore).toHaveBeenCalledWith('[1]');
  });
});
