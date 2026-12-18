import { fireEvent, render, screen } from '@testing-library/react';
import { Search } from 'lucide-react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NodeAssistant } from './NodeAssistant';

afterEach(() => vi.restoreAllMocks());

describe('NodeAssistant', () => {
  it('runs the chip action when its button is clicked', () => {
    const onRun = vi.fn();
    render(
      <NodeAssistant
        chips={[
          { id: 'p', icon: Search, labelKey: 'Charts.NodeEditor.Assistant.Chip.Problems', onRun },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Trouver les problèmes' }));
    expect(onRun).toHaveBeenCalledTimes(1);
  });

  it('answers a prompt with the hint only, and makes no network call', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    render(<NodeAssistant chips={[]} />);
    const box = screen.getByRole('textbox');
    fireEvent.change(box, { target: { value: 'Ajoute un noeud' } });
    fireEvent.submit(box.closest('form') as HTMLFormElement);
    expect(screen.getByRole('status').textContent).toContain('Aucune réponse automatique');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('shows no hint for an empty prompt', () => {
    render(<NodeAssistant chips={[]} />);
    fireEvent.submit(screen.getByRole('textbox').closest('form') as HTMLFormElement);
    expect(screen.queryByRole('status')).toBeNull();
  });
});
