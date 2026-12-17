import { HealthSchema } from '@apds/core/schemas';
import { useQuery } from '@tanstack/react-query';

export type RoadmapStatus = 'done' | 'doing' | 'next' | 'later';
export interface RoadmapItem {
  g: string;
  t: string;
  s: RoadmapStatus;
  src?: string;
}
export interface Roadmap {
  updated: string;
  items: RoadmapItem[];
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return (await res.json()) as T;
}

export const useRoadmap = () =>
  useQuery({ queryKey: ['roadmap'], queryFn: () => getJson<Roadmap>('/design/roadmap.json') });

export const useVersion = () =>
  useQuery({
    queryKey: ['version'],
    queryFn: () => getJson<{ sha: string; built: string }>('/design/version.json'),
    refetchInterval: 30_000,
  });

export const useHealth = () =>
  useQuery({
    queryKey: ['health'],
    queryFn: async () => HealthSchema.parse(await getJson('/design/api/health')),
    refetchInterval: 30_000,
    retry: false,
  });
