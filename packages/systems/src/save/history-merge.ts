/**
 * history-merge.ts: one newest-first list of versions from this device and from the server
 *
 * Context: the history panel shows the snapshots kept on this device and the versions the server keeps
 * for a signed-in person. They come from two places with different data, so the panel needs one list.
 * What it implements: mergeHistory() combines both lists, newest first. A server version has no body
 * (the server lists sizes and times only), so the row says where it lives and cannot be restored here.
 * Gotcha: rows keep their source, so the restore button is only offered for local rows.
 */
import type { RemoteRevision } from './types';

export interface LocalVersion {
  id: string;
  savedAt: number;
  size: number;
}

export interface HistoryRow {
  key: string;
  savedAt: number;
  size: number;
  source: 'local' | 'server';
  /** The local snapshot id; set only for local rows, so only they can be restored. */
  localId?: string;
}

export function mergeHistory(local: LocalVersion[], remote: RemoteRevision[]): HistoryRow[] {
  const rows: HistoryRow[] = [
    ...local.map((v) => ({
      key: `local:${v.id}`,
      savedAt: v.savedAt,
      size: v.size,
      source: 'local' as const,
      localId: v.id,
    })),
    ...remote.map((r) => ({
      key: `server:${r.id}`,
      savedAt: r.savedAt,
      size: r.size,
      source: 'server' as const,
    })),
  ];
  return rows.sort((a, b) => b.savedAt - a.savedAt);
}
