import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RadioGroup } from './RadioGroup';

const OPTIONS = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
  { value: 'c', label: 'Gamma', disabled: true },
] as const;

const opts = [...OPTIONS];

describe('RadioGroup', () => {
  it('reports the value of the clicked option', () => {
    const onChange = vi.fn();
    render(<RadioGroup label="Letter" options={opts} onChange={onChange} />);
    fireEvent.click(screen.getByText('Beta'));
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('moves the selection with ArrowDown and reports it', async () => {
    const onChange = vi.fn();
    render(<RadioGroup label="Letter" options={opts} defaultValue="a" onChange={onChange} />);
    screen.getByRole('radio', { name: 'Alpha' }).focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('reflects a controlled value and ignores clicks until the parent changes it', () => {
    const { rerender } = render(<RadioGroup label="Letter" options={opts} value="b" />);
    expect((screen.getByRole('radio', { name: 'Beta' }) as HTMLInputElement).checked).toBe(true);
    fireEvent.click(screen.getByText('Alpha'));
    expect((screen.getByRole('radio', { name: 'Beta' }) as HTMLInputElement).checked).toBe(true);
    rerender(<RadioGroup label="Letter" options={opts} value="a" />);
    expect((screen.getByRole('radio', { name: 'Alpha' }) as HTMLInputElement).checked).toBe(true);
  });

  it('starts on defaultValue and follows the user when uncontrolled', () => {
    render(<RadioGroup label="Letter" options={opts} defaultValue="a" />);
    expect((screen.getByRole('radio', { name: 'Alpha' }) as HTMLInputElement).checked).toBe(true);
    fireEvent.click(screen.getByText('Beta'));
    expect((screen.getByRole('radio', { name: 'Beta' }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole('radio', { name: 'Alpha' }) as HTMLInputElement).checked).toBe(false);
  });

  it('does not select a disabled option', () => {
    const onChange = vi.fn();
    render(<RadioGroup label="Letter" options={opts} onChange={onChange} />);
    fireEvent.click(screen.getByText('Gamma'));
    expect(onChange).not.toHaveBeenCalled();
    expect((screen.getByRole('radio', { name: 'Gamma' }) as HTMLInputElement).disabled).toBe(true);
  });

  it('names the group from its label', () => {
    render(<RadioGroup label="Letter" options={opts} />);
    expect(screen.getByRole('group', { name: 'Letter' })).toBeTruthy();
  });

  it('card variant picks, names picture-only tiles and clears on a second click', () => {
    const onChange = vi.fn();
    const onDeselect = vi.fn();
    render(
      <RadioGroup
        label="Pick"
        variant="card"
        value="a"
        options={[
          { value: 'a', label: <i>A</i>, ariaLabel: 'Alpha' },
          { value: 'b', label: <i>B</i>, ariaLabel: 'Beta' },
        ]}
        onChange={onChange}
        onDeselect={onDeselect}
      />,
    );
    fireEvent.click(screen.getByRole('radio', { name: 'Beta' }));
    expect(onChange).toHaveBeenCalledWith('b');
    fireEvent.click(screen.getByRole('radio', { name: 'Alpha' }));
    expect(onDeselect).toHaveBeenCalledTimes(1);
  });
});
