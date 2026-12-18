/**
 * data.ts: the data hooks the wiki reads from the server, with their types and their fallbacks.
 *
 * Where it lives: apps/site/src. Used by the Roadmap, Status and Tests pages.
 * Problem: those pages need the same data (roadmap, version, health, test results) with the same
 * loading, error and retry behaviour, and the types must match what the server really sends.
 * What it does: defines RoadmapStatus and RoadmapItem, and wraps each source in a TanStack Query
 * hook (useRoadmap, useVersion, useHealth, useTestResults). Health is checked against the
 * HealthSchema from @blue-design/core, so a bad response fails loudly instead of showing wrong data.
 * Gotcha: the roadmap comes from site/roadmap.json as a static file first, so the page works even
 * when the API is down. The live votes live in systemApi.ts, not here.
 */
import { createApiCall } from '@blue-design/core';
import { HealthSchema } from '@blue-design/core/schemas';
import { useQuery } from '@tanstack/react-query';

export type RoadmapStatus = 'done' | 'doing' | 'next' | 'later';
export interface RoadmapItem {
  g: string;
  t: string;
  /** French title, shown on the French pages. Falls back to `t`. */
  fr?: string;
  s: RoadmapStatus;
  src?: string;
}
/** The title in the reader language: the French one when the page is French and the item has one. */
export const roadmapTitle = (item: { t: string; fr?: string }, lang: string): string =>
  lang === 'fr' && item.fr ? item.fr : item.t;
export interface Roadmap {
  updated: string;
  items: RoadmapItem[];
}

const call = createApiCall('');
const getJson = <T>(url: string) =>
  call<T>(url, { cache: 'no-store', signal: AbortSignal.timeout(8000) });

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
