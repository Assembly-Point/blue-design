import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Input } from './Input';
import { Switch } from './Switch';
import { Textarea } from './Textarea';

describe('Switch', () => {
  it('toggles and also runs a caller onClick', () => {
    const onChange = vi.fn();
    const onClick = vi.fn();
    render(<Switch label="Notify" checked={false} onChange={onChange} onClick={onClick} />);
    fireEvent.click(screen.getByRole('switch', { name: 'Notify' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('lets a caller onClick cancel the toggle with preventDefault', () => {
    const onChange = vi.fn();
    render(
      <Switch
        label="Notify"
        checked={false}
        onChange={onChange}
        onClick={(event) => event.preventDefault()}
      />,
    );
    fireEvent.click(screen.getByRole('switch', { name: 'Notify' }));
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('Textarea counter', () => {
  it('starts from defaultValue and follows typing when uncontrolled', () => {
    render(<Textarea label="Note" maxLength={10} showCount defaultValue="abc" />);
    expect(screen.getByText('3 / 10')).toBeTruthy();
    fireEvent.change(screen.getByRole('textbox', { name: 'Note' }), { target: { value: 'abcde' } });
    expect(screen.getByText('5 / 10')).toBeTruthy();
  });

  it('still calls the caller onChange', () => {
    const onChange = vi.fn();
    render(<Textarea label="Note" onChange={onChange} />);
    fireEvent.change(screen.getByRole('textbox', { name: 'Note' }), { target: { value: 'x' } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe('Input disabled state', () => {
  it('drops the hover border while disabled', () => {
    const { container, rerender } = render(<Input label="Name" />);
    const box = () => container.querySelector('.blue-design-field') as HTMLElement;
    expect(box().className).toContain('hover:border-mute');
    rerender(<Input label="Name" disabled />);
    expect(box().className).not.toContain('hover:border-mute');
  });
});
