import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';
import { Dropdown } from './Dropdown';
import { Switch } from './Switch';

describe('Switch', () => {
  it('still toggles when the caller also passes onClick', () => {
    const onChange = vi.fn();
    const onClick = vi.fn();
    render(<Switch label="Sound" checked={false} onChange={onChange} onClick={onClick} />);
    fireEvent.click(screen.getByRole('switch', { name: 'Sound' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('lets the caller cancel the toggle with preventDefault', () => {
    const onChange = vi.fn();
    render(
      <Switch label="Sound" checked onChange={onChange} onClick={(e) => e.preventDefault()} />,
    );
    fireEvent.click(screen.getByRole('switch', { name: 'Sound' }));
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('Button', () => {
  it('hands the DOM node to a caller ref', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Save</Button>);
    expect(ref.current).toBe(screen.getByRole('button', { name: 'Save' }));
  });
});

describe('Dropdown', () => {
  const setup = () => {
    const onA = vi.fn();
    render(
      <Dropdown
        label="More"
        items={[
          { id: 'a', label: 'Rename', onSelect: onA },
          { id: 'b', label: 'Copy', onSelect: () => {} },
          { id: 'c', label: 'Delete', danger: true, onSelect: () => {} },
        ]}
      />,
    );
    const trigger = screen.getByRole('button', { name: /More/ });
    return { trigger, onA };
  };

  it('moves focus onto items with the arrow keys, Home and End', () => {
    const { trigger } = setup();
    trigger.focus();
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Rename' }));
    fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Copy' }));
    fireEvent.keyDown(document.activeElement as Element, { key: 'End' });
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Delete' }));
    fireEvent.keyDown(document.activeElement as Element, { key: 'Home' });
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Rename' }));
  });

  it('returns focus to the trigger on Escape', () => {
    const { trigger } = setup();
    trigger.focus();
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('returns focus to the trigger after a keyboard choice', () => {
    const { trigger, onA } = setup();
    trigger.focus();
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    fireEvent.keyDown(document.activeElement as Element, { key: 'Enter' });
    expect(onA).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(trigger);
  });
});
