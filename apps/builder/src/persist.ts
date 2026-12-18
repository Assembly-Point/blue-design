/**
 * persist.ts: keeps the page you are building safe across reloads and closed tabs.
 *
 * Where it lives: apps/builder/src. store.ts and App.tsx call saveProject and loadProject.
 * Problem: a designer can spend an hour on a page. A reload or a crash must not lose it, and
 * this must work offline, with no server.
 * What it does: stores the project as one JSON string under the key "current" in the browser's
 * IndexedDB (database blue-design-builder). loadProject reads it back and runs it through parseProject,
 * so a corrupt or old save is rejected rather than loaded.
 * Gotcha: the save is per browser profile, not per account. A page built on one computer does not
 * follow the designer to another one; use Export JSON to move it.
 */
import { registerDatabase } from '@blue-design/core/storage';
import { type Project, parseProject } from './model';

const DB = 'blue-design-builder';
const STORE = 'projects';
const KEY = 'current';

registerDatabase({ name: DB, label: 'Builder project' });

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveProject(p: Project): Promise<void> {
  const db = await open();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(JSON.stringify(p), KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function loadProject(): Promise<Project | null> {
  const db = await open();
  const raw = await new Promise<unknown>((resolve, reject) => {
    const req = db.transaction(STORE).objectStore(STORE).get(KEY);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  db.close();
  if (typeof raw !== 'string') return null;
  const r = parseProject(raw);
  return r.ok ? r.project : null;
}
