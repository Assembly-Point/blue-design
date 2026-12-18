import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { GNode, ValidationIssue } from './graphModel';
import { NodeInspector } from './NodeInspector';

const node: GNode = {
  id: 'a',
  label: 'Resize',
  kind: 'process',
  x: 0,
  y: 0,
  inputs: ['in'],
  outputs: ['out'],
};

describe('NodeInspector', () => {
  it('shows nothing about a node when none is selected', () => {
    render(<NodeInspector node={undefined} issues={[]} />);
    expect(screen.queryByRole('region')).toBeNull();
  });

  it('names the selected node and lists each problem on it', () => {
    const issues: ValidationIssue[] = [
      { code: 'cycle', level: 'error', message: 'The flow has a loop' },
      { code: 'bad-pin', level: 'warn', node: 'a', pin: 0, message: 'Pin is unused' },
    ];
    render(<NodeInspector node={node} issues={issues} status="failed" />);
    expect(screen.getByRole('heading', { name: 'Resize' })).toBeTruthy();
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]?.textContent?.startsWith('✕ ')).toBe(true);
    expect(items[1]?.textContent?.startsWith('! ')).toBe(true);
  });

  it('shows the run state as text, not only colour', () => {
    const { rerender } = render(<NodeInspector node={node} issues={[]} status="done" />);
    const doneText = screen.getByText(/\S/, { selector: 'span.font-medium' }).textContent;
    rerender(<NodeInspector node={node} issues={[]} status="running" />);
    const runningText = screen.getByText(/\S/, { selector: 'span.font-medium' }).textContent;
    expect(doneText).toBeTruthy();
    expect(runningText).toBeTruthy();
    expect(doneText).not.toBe(runningText);
  });
});
