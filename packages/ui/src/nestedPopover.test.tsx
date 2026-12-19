import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { Combobox } from './Combobox';
import { Popover } from './Popover';
import { Tooltip } from './Tooltip';

function Nested() {
  return (
    <Popover
      label="Outer"
      trigger={(p) => (
        <button type="button" {...p}>
          Filters
        </button>
      )}
    >
      <Popover
        label="Inner"
        trigger={(p) => (
          <button type="button" {...p}>
            More
          </button>
        )}
      >
        <button type="button">Deep</button>
      </Popover>
    </Popover>
  );
}

describe('a popover inside a popover', () => {
  it('keeps the outer one open when a control of the inner one is pressed', async () => {
    const user = userEvent.setup();
    render(<Nested />);
    await user.click(screen.getByText('Filters'));
    await user.click(screen.getByText('More'));
    await user.click(screen.getByText('Deep'));
    expect(screen.queryByRole('dialog', { name: 'Outer' })).not.toBeNull();
    expect(screen.queryByRole('dialog', { name: 'Inner' })).not.toBeNull();
  });

  it('closes only the newest one on Escape', async () => {
    const user = userEvent.setup();
    render(<Nested />);
    await user.click(screen.getByText('Filters'));
    await user.click(screen.getByText('More'));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Inner' })).toBeNull();
    expect(screen.queryByRole('dialog', { name: 'Outer' })).not.toBeNull();
  });

  it('hides only the tooltip on Escape when one is shown inside a popover', async () => {
    const user = userEvent.setup();
    render(
      <Popover
        label="Outer"
        trigger={(p) => (
          <button type="button" {...p}>
            Filters
          </button>
        )}
      >
        <Tooltip content="Help">
          <button type="button">Field</button>
        </Tooltip>
      </Popover>,
    );
    await user.click(screen.getByText('Filters'));
    act(() => screen.getByText('Field').blur());
    act(() => screen.getByText('Field').focus());
    fireEvent.focus(screen.getByText('Field'));
    if (!screen.queryByRole('tooltip')) throw new Error('tooltip not shown, test is void');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(screen.queryByRole('dialog', { name: 'Outer' })).not.toBeNull();
  });

  it('closes only the list on Escape when a combobox sits in a popover', async () => {
    const user = userEvent.setup();
    render(
      <Popover
        label="Outer"
        trigger={(p) => (
          <button type="button" {...p}>
            Filters
          </button>
        )}
      >
        <Combobox
          label="City"
          options={[{ value: 'a', label: 'Amos' }]}
          value=""
          onChange={() => {}}
        />
      </Popover>,
    );
    await user.click(screen.getByText('Filters'));
    const field = screen.getByRole('combobox');
    await user.type(field, 'am');
    expect(field.getAttribute('aria-expanded')).toBe('true');
    await user.keyboard('{Escape}');
    expect(field.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('dialog', { name: 'Outer' })).not.toBeNull();
  });
});

describe('the top layer', () => {
  // jsdom has no Popover API, so record which elements the page asked to lift.
  const lifted: Element[] = [];
  const proto = HTMLElement.prototype as { showPopover?: () => void };
  afterEach(() => {
    delete proto.showPopover;
    lifted.length = 0;
  });

  it('lifts the list only while open, so a glass parent cannot shift it', async () => {
    proto.showPopover = function (this: HTMLElement) {
      lifted.push(this);
    };
    const user = userEvent.setup();
    render(<Combobox label="City" options={[{ value: 'a', label: 'Amos' }]} />);
    const field = screen.getByRole('combobox');
    const list = document.getElementById(field.getAttribute('aria-controls') ?? '');
    expect(lifted).toEqual([]);
    await user.type(field, 'am');
    expect(lifted).toEqual([list]);
    expect(list?.getAttribute('popover')).toBe('manual');
    await user.keyboard('{Escape}');
    expect(list?.hasAttribute('popover')).toBe(false);
  });
});
