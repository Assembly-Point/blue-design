import { MutationObserver, QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import type { SystemClient } from './client';
import { roadmapQuery, systemKeys, voteMutationOptions } from './hooks';
import type { RoadmapList } from './types';

const list = (): RoadmapList =>
  ({
    items: [
      { id: 'a', votes: 2, voted: false },
      { id: 'b', votes: 0, voted: false },
    ],
    counts: {},
    voter: 'anonymous',
  }) as unknown as RoadmapList;

const setup = (vote: SystemClient['vote']) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc.setQueryData(systemKeys.roadmap(), list());
  const client = { vote, roadmap: async () => list() } as unknown as SystemClient;
  return { qc, observer: new MutationObserver(qc, voteMutationOptions(client, qc)) };
};
const items = (qc: QueryClient) => qc.getQueryData<RoadmapList>(systemKeys.roadmap())?.items;

describe('roadmap hooks', () => {
  it('fetches the roadmap through the client under a stable key', async () => {
    const qc = new QueryClient();
    const roadmap = vi.fn(async () => list());
    const c = { roadmap } as unknown as SystemClient;
    expect((await qc.fetchQuery(roadmapQuery(c, 'todo'))).items).toHaveLength(2);
    expect(roadmap).toHaveBeenCalledWith('todo');
    expect(qc.getQueryData(systemKeys.roadmap('todo'))).toBeTruthy();
  });

  it('flips the vote at once and settles on the server count', async () => {
    let release: (v: { id: string; votes: number; voted: boolean }) => void = () => {};
    const { qc, observer } = setup(() => new Promise((r) => (release = r)));
    const done = observer.mutate({ id: 'a', voted: true });
    await vi.waitFor(() => expect(items(qc)?.[0]).toMatchObject({ voted: true, votes: 3 }));
    release({ id: 'a', votes: 7, voted: true });
    await done;
    expect(items(qc)?.[0]).toMatchObject({ voted: true, votes: 7 });
    expect(items(qc)?.[1]).toMatchObject({ voted: false, votes: 0 });
  });

  it('rolls back when the server refuses the vote', async () => {
    const { qc, observer } = setup(async () => {
      throw new Error('Voting is closed');
    });
    await expect(observer.mutate({ id: 'a', voted: true })).rejects.toThrow('closed');
    expect(items(qc)?.[0]).toMatchObject({ voted: false, votes: 2 });
  });

  it('never shows negative votes when unvoting a zero', async () => {
    const { qc, observer } = setup(() => new Promise(() => {}));
    void observer.mutate({ id: 'b', voted: false });
    await vi.waitFor(() => expect(items(qc)?.[1]?.votes).toBe(0));
  });
});
