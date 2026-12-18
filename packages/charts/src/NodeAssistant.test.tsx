import { fireEvent, render, screen, within } from '@testing-library/react';
import { Search } from 'lucide-react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NodeAssistant } from './NodeAssistant';

afterEach(() => vi.restoreAllMocks());

const chips = [
  {
    id: 'p',
    icon: Search,
    labelKey: 'Charts.NodeEditor.Assistant.Chip.Problems' as const,
    action: 'problems' as const,
  },
];

const box = () => screen.getByRole('textbox');

function ask(prompt: string) {
  fireEvent.change(box(), { target: { value: prompt } });
  fireEvent.keyDown(box(), { key: 'Enter' });
}

describe('NodeAssistant', () => {
  it('runs the chip action when its button is clicked', () => {
    const onAction = vi.fn();
    render(<NodeAssistant chips={chips} onAction={onAction} />);
    fireEvent.click(screen.getByRole('button', { name: 'Trouver les problèmes' }));
    expect(onAction).toHaveBeenCalledWith('problems');
  });

  it('answers a prompt in the message list and runs its action on Enter', () => {
    const onAction = vi.fn();
    render(<NodeAssistant chips={chips} onAction={onAction} />);
    ask('problèmes');
    const log = screen.getByRole('log');
    expect(within(log).getByText('problèmes')).toBeTruthy();
    expect(within(log).getByText('Je sélectionne le premier problème du graphe.')).toBeTruthy();
    expect(onAction).toHaveBeenCalledWith('problems');
    expect((box() as HTMLTextAreaElement).value).toBe('');
  });

  it('lists the actions as chips when the prompt is not understood', () => {
    const onAction = vi.fn();
    render(<NodeAssistant chips={chips} onAction={onAction} />);
    ask('bonjour');
    const log = screen.getByRole('log');
    expect(within(log).getByText(/Je peux trouver les problèmes/)).toBeTruthy();
    expect(onAction).not.toHaveBeenCalled();
    fireEvent.click(within(log).getByRole('button', { name: 'Trouver les problèmes' }));
    expect(onAction).toHaveBeenCalledWith('problems');
  });

  it('keeps the line on Shift+Enter and clears it on Escape', () => {
    const onAction = vi.fn();
    render(<NodeAssistant chips={chips} onAction={onAction} />);
    fireEvent.change(box(), { target: { value: 'annuler' } });
    fireEvent.keyDown(box(), { key: 'Enter', shiftKey: true });
    expect(screen.queryByRole('log')).toBeNull();
    fireEvent.keyDown(box(), { key: 'Escape' });
    expect((box() as HTMLTextAreaElement).value).toBe('');
    expect(onAction).not.toHaveBeenCalled();
  });

  it('recalls the last sent prompt with ArrowUp', () => {
    render(<NodeAssistant chips={chips} onAction={vi.fn()} />);
    ask('historique');
    fireEvent.keyDown(box(), { key: 'ArrowUp' });
    expect((box() as HTMLTextAreaElement).value).toBe('historique');
  });

  it('makes no network call', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    render(<NodeAssistant chips={chips} onAction={vi.fn()} />);
    ask('lancer');
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
