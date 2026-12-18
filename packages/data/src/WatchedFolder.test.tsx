import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { WatchedFolder, type WatchedFolderProps } from './WatchedFolder';

const base: WatchedFolderProps = {
  path: 'C:/Users/demersa/Pictures/Imports/2026-12-18',
  intervalMinutes: 60,
  onIntervalChange: () => {},
  active: true,
  onToggleActive: () => {},
  onScanNow: () => {},
};

describe('WatchedFolder', () => {
  it('reports the interval in minutes when the select changes', async () => {
    const onIntervalChange = vi.fn();
    render(<WatchedFolder {...base} onIntervalChange={onIntervalChange} />);
    await userEvent.selectOptions(screen.getByRole('combobox'), '15');
    expect(onIntervalChange).toHaveBeenCalledWith(15);
  });

  it('calls onScanNow once when Scan now is clicked', async () => {
    const onScanNow = vi.fn();
    render(<WatchedFolder {...base} onScanNow={onScanNow} />);
    await userEvent.click(screen.getByRole('button', { name: /scan|scanner/i }));
    expect(onScanNow).toHaveBeenCalledTimes(1);
  });

  it('disables Scan now while the path is empty', () => {
    render(<WatchedFolder {...base} path="" />);
    expect(
      (screen.getByRole('button', { name: /scan|scanner/i }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it('shows the running state and disables Scan now while scanning', () => {
    render(<WatchedFolder {...base} scanning progress="120 sur 800 fichiers" />);
    expect(
      (screen.getByRole('button', { name: /scan|analyse/i }) as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(screen.getByText('120 sur 800 fichiers')).toBeTruthy();
  });

  it('shows the error text in an alert', () => {
    render(<WatchedFolder {...base} error="Dossier introuvable" />);
    expect(screen.getByRole('alert').textContent).toContain('Dossier introuvable');
  });
});
