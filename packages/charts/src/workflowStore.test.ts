import { describe, expect, it } from 'vitest';
import type { Graph } from './graphModel';
import { createWorkflowStore, type KeyValue, WORKFLOW_STORAGE_KEY } from './workflowStore';

/** Map-backed storage: no browser, no network. */
function memory(): KeyValue {
  const m = new Map<string, string>();
  return { get: (k) => m.get(k) ?? null, set: (k, v) => void m.set(k, v) };
}

const graph: Graph = {
  nodes: [
    { id: 'a', label: 'Source', kind: 'source', x: 0, y: 0, inputs: [], outputs: ['out'] },
    { id: 'b', label: 'Output', kind: 'output', x: 200, y: 0, inputs: ['in'], outputs: [] },
  ],
  edges: [{ id: 'e1', from: { node: 'a', pin: 0 }, to: { node: 'b', pin: 0 } }],
};

function make() {
  let t = 1000;
  let n = 0;
  return createWorkflowStore(
    memory(),
    () => t++,
    () => `id${n++}`,
  );
}

describe('workflowStore', () => {
  it('creates, trims and lists named workflows', () => {
    const s = make();
    const w = s.create('  Nightly  ', graph);
    expect(w?.name).toBe('Nightly');
    expect(s.list().map((x) => x.name)).toEqual(['Nightly']);
    expect(s.create('   ', graph)).toBeUndefined();
    expect(s.list()).toHaveLength(1);
  });

  it('renames and refuses an empty name', () => {
    const s = make();
    const w = s.create('Draft', graph);
    if (!w) throw new Error('create failed');
    expect(s.rename(w.id, 'Final')).toBe(true);
    expect(s.get(w.id)?.name).toBe('Final');
    expect(s.rename(w.id, ' ')).toBe(false);
    expect(s.rename('missing', 'X')).toBe(false);
    expect(s.get(w.id)?.name).toBe('Final');
  });

  it('duplicates a workflow with its own id and graph copy', () => {
    const s = make();
    const w = s.create('Base', graph);
    if (!w) throw new Error('create failed');
    const copy = s.duplicate(w.id, 'Base copy');
    expect(copy?.id).not.toBe(w.id);
    expect(copy?.graph).toEqual(graph);
    expect(s.list()).toHaveLength(2);
  });

  it('deletes only the named workflow', () => {
    const s = make();
    const a = s.create('A', graph);
    const b = s.create('B', graph);
    if (!a || !b) throw new Error('create failed');
    expect(s.remove(a.id)).toBe(true);
    expect(s.remove(a.id)).toBe(false);
    expect(s.list().map((x) => x.id)).toEqual([b.id]);
  });

  it('round-trips a saved graph through save and load', () => {
    const s = make();
    const w = s.create('Flow', graph);
    if (!w) throw new Error('create failed');
    const edited: Graph = { ...graph, nodes: [...graph.nodes].reverse() };
    expect(s.save(w.id, edited)).toBe(true);
    expect(s.load(w.id)).toEqual(edited);
    expect(s.save('missing', edited)).toBe(false);
    expect(s.load('missing')).toBeUndefined();
  });

  it('exports JSON that imports back to the same graph', () => {
    const s = make();
    const w = s.create('Export me', graph);
    if (!w) throw new Error('create failed');
    const text = s.exportJson(w.id);
    if (!text) throw new Error('export failed');
    const result = s.importJson(text, 'Imported');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.workflow.graph).toEqual(graph);
  });

  it('rejects invalid JSON and reports the error code', () => {
    const s = make();
    expect(s.importJson('{not json', 'X')).toEqual({ ok: false, errors: ['json'] });
  });

  it('rejects a JSON file that is not a graph and reports why', () => {
    const s = make();
    const bad = JSON.stringify({ graph: { nodes: [{ id: 1 }], edges: [] } });
    expect(s.importJson(bad, 'X')).toEqual({ ok: false, errors: ['graph'] });
    expect(s.list()).toHaveLength(0);
  });

  it('tolerates corrupt stored data by treating it as empty', () => {
    const kv = memory();
    kv.set(WORKFLOW_STORAGE_KEY, '[{"id":');
    expect(createWorkflowStore(kv).list()).toEqual([]);
  });
});
