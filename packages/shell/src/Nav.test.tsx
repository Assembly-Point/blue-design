// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { beforeAll, describe, expect, it } from 'vitest';
import { MobileNav, rovingIndex, Tabs } from './Nav';

describe('rovingIndex', () => {
  it('wraps with arrows and jumps with Home and End', () => {
    expect(rovingIndex('ArrowRight', 2, 3, 'ArrowLeft', 'ArrowRight')).toBe(0);
    expect(rovingIndex('ArrowLeft', 0, 3, 'ArrowLeft', 'ArrowRight')).toBe(2);
    expect(rovingIndex('End', 0, 3, 'ArrowLeft', 'ArrowRight')).toBe(2);
    expect(rovingIndex('Home', 2, 3, 'ArrowLeft', 'ArrowRight')).toBe(0);
    expect(rovingIndex('a', 0, 3, 'ArrowLeft', 'ArrowRight')).toBeNull();
  });
});

// jsdom has no layout: give the strip room so every tab is visible, as on a desktop.
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get: () => 1200,
  });
});

function TabStrip() {
  const [active, setActive] = useState('fields');
  return (
    <Tabs
      label="Farm"
      active={active}
      onSelect={setActive}
      tabs={[
        { id: 'fields', label: 'Fields', icon: null, panel: <p>Field list</p> },
        { id: 'crates', label: 'Crates', icon: null, panel: <p>Crate list</p> },
        { id: 'bees', label: 'Bees', icon: null, panel: <p>Hive list</p> },
      ]}
    />
  );
}

describe('Tabs', () => {
  it('arrow keys and End select a tab and move focus onto it', () => {
    render(<TabStrip />);
    const fields = screen.getByRole('tab', { name: 'Fields' });
    fields.focus();
    fireEvent.keyDown(fields, { key: 'ArrowRight' });
    const crates = screen.getByRole('tab', { name: 'Crates' });
    expect(crates.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(crates);
    fireEvent.keyDown(crates, { key: 'End' });
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Bees' }));
  });

  it('labels the panel with the selected tab', () => {
    render(<TabStrip />);
    const panel = screen.getByRole('tabpanel');
    const tab = screen.getByRole('tab', { name: 'Fields' });
    expect(panel.getAttribute('aria-labelledby')).toBe(tab.id);
    expect(tab.getAttribute('aria-controls')).toBe(panel.id);
    expect(screen.getByRole('tabpanel', { name: 'Fields' }).textContent).toBe('Field list');
  });
});

describe('MobileNav', () => {
  const items = [
    { id: 'home', label: 'Home', icon: null, pinned: true },
    { id: 'mail', label: 'Mail', icon: null },
    { id: 'bees', label: 'Bees', icon: null },
  ];

  it('moves focus into the More sheet, keeps Tab inside, and Escape returns focus to More', () => {
    render(<MobileNav items={items} active="home" onSelect={() => {}} />);
    const more = screen.getByRole('button', { name: /More|Plus/ });
    fireEvent.click(more);
    const sheet = screen.getByRole('dialog');
    const buttons = [...sheet.querySelectorAll('button')];
    expect(document.activeElement).toBe(buttons[0]);
    (buttons.at(-1) as HTMLElement).focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(buttons[0]);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(more);
  });
});
