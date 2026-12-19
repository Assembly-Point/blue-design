import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Accordion, nextOpen } from './Accordion';
import { Chip, ChipGroup } from './Chip';

const items = [
  { id: 'soil', title: 'Soil', content: 'pH 4.8' },
  { id: 'water', title: 'Water', content: 'Every 3 days' },
  { id: 'pests', title: 'Pests', content: 'None', disabled: true },
];

// jsdom does not toggle <details> on a summary click, so drive it the way the browser does.
function toggle(title: string) {
  const details = screen.getByText(title).closest('details') as HTMLDetailsElement;
  details.open = !details.open;
  fireEvent(details, new Event('toggle'));
  return details;
}

describe('nextOpen', () => {
  it('single mode keeps only the section that opened; closing removes just that one', () => {
    expect(nextOpen(['a'], 'b', true, 'single')).toEqual(['b']);
    expect(nextOpen(['a', 'b'], 'b', true, 'multiple')).toEqual(['a', 'b']);
    expect(nextOpen(['a'], 'b', true, 'multiple')).toEqual(['a', 'b']);
    expect(nextOpen(['a', 'b'], 'a', false, 'single')).toEqual(['b']);
  });
});

describe('Accordion', () => {
  it('single mode closes the open section when another opens', () => {
    const onOpenChange = vi.fn();
    render(
      <Accordion items={items} type="single" defaultOpen={['soil']} onOpenChange={onOpenChange} />,
    );
    toggle('Water');
    expect(onOpenChange).toHaveBeenLastCalledWith(['water']);
    const soil = screen.getByText('Soil').closest('details') as HTMLDetailsElement;
    expect(soil.open).toBe(false);
  });

  it('multiple mode keeps both open', () => {
    const onOpenChange = vi.fn();
    render(<Accordion items={items} defaultOpen={['soil']} onOpenChange={onOpenChange} />);
    toggle('Water');
    expect(onOpenChange).toHaveBeenLastCalledWith(['soil', 'water']);
  });

  it('a disabled section ignores clicks on its header', () => {
    render(<Accordion items={items} />);
    const summary = screen.getByText('Pests').closest('summary') as HTMLElement;
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    summary.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });
});

describe('Chip', () => {
  it('a toggle chip reports the flipped state', async () => {
    const onPressedChange = vi.fn();
    const user = userEvent.setup();
    render(
      <Chip pressed={false} onPressedChange={onPressedChange}>
        Organic
      </Chip>,
    );
    const button = screen.getByRole('button', { name: 'Organic' });
    expect(button.getAttribute('aria-pressed')).toBe('false');
    await user.click(button);
    expect(onPressedChange).toHaveBeenCalledWith(true);
  });

  it('removes with its own button or with Delete, and not when disabled', async () => {
    const onRemove = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(
      <ChipGroup label="Tags">
        <Chip onRemove={onRemove} removeLabel="Remove Organic">
          Organic
        </Chip>
      </ChipGroup>,
    );
    expect(screen.getByRole('group', { name: 'Tags' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Remove Organic' }));
    screen.getByRole('button', { name: 'Remove Organic' }).focus();
    await user.keyboard('{Delete}');
    expect(onRemove).toHaveBeenCalledTimes(2);
    rerender(
      <Chip onRemove={onRemove} removeLabel="Remove Organic" disabled>
        Organic
      </Chip>,
    );
    await user.click(screen.getByRole('button', { name: 'Remove Organic' }));
    expect(onRemove).toHaveBeenCalledTimes(2);
  });
});
