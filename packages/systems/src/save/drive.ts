/**
 * drive.ts: the Google Drive save target, with the rules for not overwriting someone else's edits
 *
 * Context: a document kept in Google Drive can also be edited elsewhere (another device, the Drive web
 * app). The app must never silently overwrite a newer remote edit, and must never drop its own local
 * edits. The rules for that decision live here, separate from the network calls, so they can be tested.
 * What it implements: DRIVE_SCOPE is the one permission requested (drive.file). DriveApi is the thin port
 * over the Drive calls the target needs, so tests and the demo run with no network (the real one is in
 * drive-api.ts). planDrive() decides, for each save, whether to create the file, update it, or copy the
 * newer remote version aside and then write ours. planDriveSave() makes that decision. createDriveTarget() wraps all of this as a SaveTarget.
 * Gotcha: a remote file newer than the last known sync is kept as a dated copy, never thrown away.
 */
import { NeedsAccessError, type RemoteRevision, type SaveDoc, type SaveTarget } from './types';

/** drive.file only: the app sees just the files it created or the user opened with it. */
export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';

export interface DriveFile {
  id: string;
  name: string;
  modifiedTime: string;
  appProperties?: Record<string, string>;
}

/** Thin port over the Drive v3 calls we need, so tests and the demo run without network. */
export interface DriveApi {
  find(name: string): Promise<DriveFile | null>;
  create(name: string, body: string, props: Record<string, string>): Promise<DriveFile>;
  update(id: string, body: string, props: Record<string, string>): Promise<DriveFile>;
  read(id: string): Promise<string>;
  /** The app's own JSON files, newest first. Optional so fakes without listing still type-check. */
  listFiles?(): Promise<DriveFile[]>;
  revisions?(id: string): Promise<RemoteRevision[]>;
}

export type DrivePlan =
  | { action: 'create' }
  | { action: 'update'; fileId: string }
  /** Remote changed since our last sync: copy it aside, then write ours. Local edits are kept. */
  | { action: 'copy-then-update'; fileId: string; copyName: string };

/**
 * Copy-update conflict plan. We never overwrite an unseen remote edit and never drop local edits:
 * a remote newer than our last known sync is preserved as a dated copy, then ours is written.
 */
export function planDriveSave(
  remote: DriveFile | null,
  lastSyncedRemoteTime: number | undefined,
  name: string,
  now: number,
): DrivePlan {
  if (!remote) return { action: 'create' };
  const remoteTime = Date.parse(remote.modifiedTime);
  const remoteChanged =
    lastSyncedRemoteTime === undefined ? false : remoteTime > lastSyncedRemoteTime;
  const foreign = remote.appProperties?.apds !== '1';
  if (remoteChanged || foreign) {
    const stamp = new Date(now).toISOString().slice(0, 16).replace(/[:T]/g, '-');
    const dot = name.lastIndexOf('.');
    const base = dot > 0 ? name.slice(0, dot) : name;
    const ext = dot > 0 ? name.slice(dot) : '';
    return {
      action: 'copy-then-update',
      fileId: remote.id,
      copyName: `${base} (copy ${stamp})${ext}`,
    };
  }
  return { action: 'update', fileId: remote.id };
}

export interface DriveTargetOptions {
  api: DriveApi;
  /** Resolves true when a token is held; false triggers the needs-access state. */
  hasAccess: () => boolean;
  fileName?: (doc: SaveDoc) => string;
  now?: () => number;
}

export function createDriveTarget(
  opts: DriveTargetOptions,
): SaveTarget & { lastSynced: Map<string, number> } {
  const lastSynced = new Map<string, number>();
  const now = opts.now ?? Date.now;
  const nameOf = opts.fileName ?? ((d) => `${d.name}.json`);
  return {
    kind: 'drive',
    label: 'Google Drive',
    durability: 3,
    lastSynced,
    async save(doc) {
      if (!opts.hasAccess()) throw new NeedsAccessError();
      const name = nameOf(doc);
      const remote = await opts.api.find(name);
      const plan = planDriveSave(remote, lastSynced.get(doc.id), name, now());
      const props = { apds: '1', docId: doc.id };
      let file: DriveFile;
      if (plan.action === 'create') file = await opts.api.create(name, doc.data, props);
      else if (plan.action === 'update') file = await opts.api.update(plan.fileId, doc.data, props);
      else {
        await opts.api.create(plan.copyName, await opts.api.read(plan.fileId), props);
        file = await opts.api.update(plan.fileId, doc.data, props);
      }
      lastSynced.set(doc.id, Date.parse(file.modifiedTime));
    },
    async load(id) {
      if (!opts.hasAccess()) throw new NeedsAccessError();
      const remote = await opts.api.find(`${id}.json`);
      if (!remote) return null;
      return {
        id,
        name: id,
        data: await opts.api.read(remote.id),
        updatedAt: Date.parse(remote.modifiedTime),
      };
    },
    async revisions(id) {
      if (!opts.hasAccess()) throw new NeedsAccessError();
      const remote = await opts.api.find(`${id}.json`);
      return remote && opts.api.revisions ? opts.api.revisions(remote.id) : [];
    },
  };
}
