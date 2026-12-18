import { I18nProvider } from '@blue-design/i18n/core';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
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

describe('WatchedFolder interval labels', () => {
  const optionLabels = (locale: 'fr' | 'en') =>
    renderToString(
      createElement(
        I18nProvider,
        { initialLocale: locale, persist: false },
        createElement(WatchedFolder, { ...base }),
      ),
    );

  it('names each interval in French', () => {
    const html = optionLabels('fr');
    expect(html).toContain('toutes les 5 minutes');
    expect(html).toContain('toutes les 15 minutes');
    expect(html).toContain('une fois par jour');
  });

  it('names each interval in English', () => {
    const html = optionLabels('en');
    expect(html).toContain('every 5 minutes');
    expect(html).toContain('every hour');
    expect(html).toContain('once a day');
  });
});
