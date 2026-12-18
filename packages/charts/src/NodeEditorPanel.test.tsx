import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { Graph, ValidationIssue } from './graphModel';
import { NodeEditorPanel } from './NodeEditorPanel';

const graph: Graph = {
  nodes: [
    { id: 'load', label: 'Load', kind: 'source', x: 0, y: 0, inputs: [], outputs: ['files'] },
    {
      id: 'export',
      label: 'Export',
      kind: 'output',
      x: 200,
      y: 0,
      inputs: ['files'],
      outputs: [],
    },
  ],
  edges: [],
};

const issues: ValidationIssue[] = [
  { code: 'cycle', level: 'error', message: 'loop' },
  { code: 'unwired-input', level: 'warn', node: 'export', pin: 0, message: 'unwired' },
];

describe('NodeEditorPanel', () => {
  it('phone sheet: a closed dock shows no body, a tab opens it, the open tab again closes it', () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <NodeEditorPanel graph={graph} issues={issues} sheet={{ open: false, onOpenChange }} />,
    );
    expect(screen.queryByRole('tabpanel')).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: /Journaux/ }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    rerender(
      <NodeEditorPanel
        graph={graph}
        issues={issues}
        tab="logs"
        sheet={{ open: true, onOpenChange }}
      />,
    );
    expect(screen.getByRole('tabpanel')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: /Journaux/ }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('shows the number of problems on the Problems tab', () => {
    render(<NodeEditorPanel graph={graph} issues={issues} />);
    expect(screen.getByRole('tab', { name: /Problèmes/ }).textContent).toContain('2');
    const list = screen.getByRole('tabpanel');
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    expect(within(list).getByText('Export:', { exact: false })).toBeTruthy();
  });

  it('lists each node in run order with its duration', () => {
    render(
      <NodeEditorPanel
        graph={graph}
        issues={[]}
        status={{ load: 'done', export: 'failed' }}
        durations={{ load: 420 }}
      />,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Exécution' }));
    const panel = screen.getByRole('tabpanel');
    const rows = within(panel).getAllByRole('listitem');
    expect(rows).toHaveLength(2);
    expect(rows[0]?.textContent).toContain('Load');
    expect(rows[0]?.textContent).toContain('420 ms');
    expect(rows[1]?.textContent).toContain('Durée inconnue');
  });

  it('shows the logs in the order they were given', () => {
    render(
      <NodeEditorPanel
        graph={graph}
        issues={[]}
        logs={[
          { level: 'info', text: 'first' },
          { level: 'error', text: 'second' },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Journaux' }));
    const rows = within(screen.getByRole('tabpanel')).getAllByRole('listitem');
    expect(rows.map((r) => r.textContent)).toEqual(['Infofirst', 'Erreursecond']);
  });

  it('lists each undo step and restores the one clicked', () => {
    const onRestore = vi.fn();
    render(
      <NodeEditorPanel
        graph={graph}
        issues={[]}
        past={[graph, { ...graph, edges: [] }]}
        onRestore={onRestore}
      />,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Historique' }));
    const rows = within(screen.getByRole('tabpanel')).getAllByRole('listitem');
    expect(rows).toHaveLength(3);
    expect(rows[1]?.textContent).toContain('Étape 2');
    fireEvent.click(within(rows[0] as HTMLElement).getByRole('button'));
    expect(onRestore).toHaveBeenCalledWith(0);
  });

  it('a problem about a node asks the app to focus that node', () => {
    const onFocusNode = vi.fn();
    render(
      <NodeEditorPanel graph={graph} issues={issues} tab="problems" onFocusNode={onFocusNode} />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Export/ }));
    expect(onFocusNode).toHaveBeenCalledWith('export');
  });

  it('follows the tab the app controls', () => {
    render(<NodeEditorPanel graph={graph} issues={[]} tab="logs" logs={[]} />);
    expect(screen.getByRole('tab', { name: 'Journaux' }).getAttribute('aria-selected')).toBe(
      'true',
    );
  });
});

describe('NodeEditorPanel phone sheet (stateful)', () => {
  function Harness() {
    const [open, setOpen] = useState(false);
    return (
      <NodeEditorPanel graph={graph} issues={issues} sheet={{ open, onOpenChange: setOpen }} />
    );
  }

  it('a tab click opens the body, a second click on the same tab collapses it', () => {
    render(<Harness />);
    expect(screen.queryByRole('tabpanel')).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: /Problèmes|Problems/ }));
    expect(screen.getByRole('tabpanel').textContent).toContain('boucle');
    fireEvent.click(screen.getByRole('tab', { name: /Problèmes|Problems/ }));
    expect(screen.queryByRole('tabpanel')).toBeNull();
  });
});
