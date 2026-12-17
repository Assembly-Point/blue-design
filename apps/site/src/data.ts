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
  const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return (await res.json()) as T;
}

export const useRoadmap = () =>
  useQuery({
    queryKey: ['roadmap'],
    queryFn: () => getJson<Roadmap>('/design/roadmap.json'),
    // A first load can hang once on a cold edge: retry quickly, then show an error with a retry button.
    retry: 2,
    retryDelay: (n) => 400 * 2 ** n,
  });

export const useVersion = () =>
  useQuery({
    queryKey: ['version'],
    queryFn: () => getJson<{ sha: string; built: string }>('/design/version.json'),
    refetchInterval: 30_000,
  });

export interface TestResult {
  name: string;
  file: string;
  status: 'pass' | 'fail' | 'skip';
  error?: string;
}
export interface TestResults {
  build: string;
  ran: string;
  tests: TestResult[];
}

export const useTestResults = () =>
  useQuery({
    queryKey: ['test-results'],
    queryFn: () => getJson<TestResults>('/design/test-results.json'),
    retry: false,
  });

export const useHealth = () =>
  useQuery({
    queryKey: ['health'],
    queryFn: async () => HealthSchema.parse(await getJson('/design/api/health')),
    refetchInterval: 30_000,
    retry: false,
  });
