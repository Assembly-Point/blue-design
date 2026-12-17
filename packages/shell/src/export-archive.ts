/**
 * export-archive.ts: packs an export into one zip: readable JSON per store plus original files.
 *
 * Context: "export everything" must give the user something they can open without the app.
 * What it implements: archiveExport(file, blobs) writes data/<store>.json (pretty JSON per source),
 * registered.json (every storage key and database), and files/<name> for each original blob.
 * Gotcha: a store name with a slash or dots is kept as is inside data/, so the names must be unique.
 */
import type { ExportBlob, ExportFile } from './data-ops';
import { type ZipEntry, zipStore } from './zip';

export function archiveExport(file: ExportFile, blobs: readonly ExportBlob[] = []): Uint8Array {
  const entries: ZipEntry[] = [
    { name: 'README.txt', data: `${file.app} export, ${file.exportedAt}\n` },
  ];
  for (const [store, value] of Object.entries(file.data)) {
    entries.push({ name: `data/${store}.json`, data: JSON.stringify(value, null, 2) });
  }
  if (file.registered) {
    entries.push({ name: 'registered.json', data: JSON.stringify(file.registered, null, 2) });
  }
  for (const b of blobs) entries.push({ name: `files/${b.name}`, data: b.data });
  return zipStore(entries, new Date(file.exportedAt));
}
