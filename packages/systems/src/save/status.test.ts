import { describe, expect, it } from 'vitest';
import { createFakeTarget } from './adapters';
import { createDriveTarget, type DriveApi, type DriveFile, planDriveSave } from './drive';
import { createSaveManager } from './manager';
import { saveLabel } from './status';
import { NeedsAccessError } from './types';

describe('saveLabel ranking', () => {
  it('ranks failed above everything', () => {
    expect(saveLabel('failed', { drive: { state: 'saved' } }).key).toBe('failed');
  });
  it('ranks needs access above error above saving', () => {
    const t = {
      drive: { state: 'needs-access' as const },
      cloud: { state: 'error' as const },
      local: { state: 'saving' as const },
    };
    expect(saveLabel('saved', t).key).toBe('needsAccess');
    expect(saveLabel('saved', { cloud: t.cloud, local: t.local }).key).toBe('error');
    expect(saveLabel('saved', { local: t.local }).key).toBe('saving');
  });
  it('never says the cloud has a copy before the first save there', () => {
    const m = createSaveManager({
      targets: [{ kind: 'cloud', label: 'Cloud', durability: 2, save: async () => {} }],
    });
    expect(saveLabel('saved', m.store.getState().targets).key).toBe('savedBrowser');
  });
  it('names the most durable saved target', () => {
    const s = { state: 'saved' as const };
    expect(saveLabel('saved', { local: s, cloud: s }).key).toBe('savedCloud');
    expect(saveLabel('saved', { local: s, cloud: s, drive: s }).key).toBe('savedDrive');
    expect(saveLabel('dirty', {}).key).toBe('dirty');
  });
});

describe('planDriveSave', () => {
  const file = (t: string, apds = '1'): DriveFile => ({
    id: 'f',
    name: 'a.json',
    modifiedTime: t,
    appProperties: { apds },
  });
  it('creates when absent', () =>
    expect(planDriveSave(null, undefined, 'a.json', 0).action).toBe('create'));
  it('updates when remote unchanged', () => {
    const p = planDriveSave(
      file('2026-01-01T00:00:00Z'),
      Date.parse('2026-01-01T00:00:00Z'),
      'a.json',
      0,
    );
    expect(p.action).toBe('update');
  });
  it('copies the remote aside when it changed since last sync', () => {
    const p = planDriveSave(
      file('2026-01-02T00:00:00Z'),
      Date.parse('2026-01-01T00:00:00Z'),
      'a.json',
      Date.UTC(2026, 0, 3, 10, 5),
    );
    expect(p).toMatchObject({
      action: 'copy-then-update',
      copyName: 'a (copy 2026-01-03-10-05).json',
    });
  });
  it('never overwrites a file we did not create', () => {
    expect(planDriveSave(file('2026-01-01T00:00:00Z', '0'), undefined, 'a.json', 0).action).toBe(
      'copy-then-update',
    );
  });
});

function memoryDrive(): DriveApi & { files: Map<string, { f: DriveFile; body: string }> } {
  const files = new Map<string, { f: DriveFile; body: string }>();
  let n = 0;
  let clock = Date.UTC(2026, 0, 1);
  const stamp = () => {
    clock += 60000;
    return new Date(clock).toISOString();
  };
  return {
    files,
    async find(name) {
      return [...files.values()].find((x) => x.f.name === name)?.f ?? null;
    },
    async create(name, body, props) {
      const f = { id: `id${++n}`, name, modifiedTime: stamp(), appProperties: props };
      files.set(f.id, { f, body });
      return f;
    },
    async update(id, body, props) {
      const f = {
        ...(files.get(id) as { f: DriveFile }).f,
        modifiedTime: stamp(),
        appProperties: props,
      };
      files.set(id, { f, body });
      return f;
    },
    async read(id) {
      return (files.get(id) as { body: string }).body;
    },
  };
}

describe('drive target', () => {
  it('keeps a remote edit as a copy and writes local edits', async () => {
    const api = memoryDrive();
    const t = createDriveTarget({ api, hasAccess: () => true });
    const doc = { id: 'p', name: 'p', data: 'one', updatedAt: 1 };
    await t.save(doc);
    const remote = await api.find('p.json');
    await api.update((remote as DriveFile).id, 'remote edit', { apds: '1' });
    await t.save({ ...doc, data: 'local edit' });
    const bodies = [...api.files.values()].map((x) => x.body).sort();
    expect(bodies).toEqual(['local edit', 'remote edit']);
  });
  it('throws NeedsAccessError without a token', async () => {
    const t = createDriveTarget({ api: memoryDrive(), hasAccess: () => false });
    await expect(t.save({ id: 'p', name: 'p', data: '', updatedAt: 0 })).rejects.toBeInstanceOf(
      NeedsAccessError,
    );
  });
});

describe('save manager', () => {
  it('records per-target state and history, dedupes, caps', async () => {
    const local = createFakeTarget('local', 1);
    const drive = createFakeTarget('drive', 3);
    drive.failNext = new NeedsAccessError();
    const m = createSaveManager({ targets: [local, drive], maxHistory: 2 });
    await m.save({ id: 'd', name: 'd', data: 'a', updatedAt: 1 });
    expect(m.store.getState().targets.drive?.state).toBe('needs-access');
    expect(m.store.getState().targets.local?.state).toBe('saved');
    await m.save({ id: 'd', name: 'd', data: 'a', updatedAt: 2 });
    expect(m.store.getState().history).toHaveLength(1);
    await m.save({ id: 'd', name: 'd', data: 'b', updatedAt: 3 });
    await m.save({ id: 'd', name: 'd', data: 'c', updatedAt: 4 });
    expect(m.store.getState().history).toHaveLength(2);
    expect(m.dropped).toBe(1);
  });
  it('fails only when every target fails', async () => {
    const a = createFakeTarget('local', 1);
    a.failNext = new Error('x');
    const m = createSaveManager({ targets: [a] });
    await m.save({ id: 'd', name: 'd', data: 'a', updatedAt: 1 });
    expect(m.store.getState().browser).toBe('failed');
  });
});
