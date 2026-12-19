/**
 * types.ts: the vocabulary of the save system (where a document is saved, and in what state)
 *
 * Context: the same document can be saved in several places: this browser (local), the Blue Design cloud
 * (cloud), and a person's Google Drive (drive). Each place reports its own state, and the status line
 * must summarise them honestly. These types name those places and states, and describe what a save
 * target must do, so any app can plug a new place in.
 * What it defines: TargetKind names the three places. TargetState is off, saving, saved, error or
 * needs-access, and BrowserState is the state of the page itself (saved, saving, dirty or failed).
 * SaveDoc is the document (an opaque serialised string with an id, name and time). SaveTarget is the
 * adapter contract: save, and optionally load and list revisions. NeedsAccessError is thrown when the
 * person must grant access first. RemoteRevision describes one past version kept by a remote place.
 * Gotcha: a higher durability number means the place keeps the data longer, and it wins the status line.
 */
export type TargetKind = 'local' | 'cloud' | 'drive';
/** idle: the place is ready but holds no save yet, so nothing may claim the work is safe there. */
export type TargetState = 'off' | 'idle' | 'saving' | 'saved' | 'error' | 'needs-access';
export type BrowserState = 'saved' | 'saving' | 'dirty' | 'failed';

export interface TargetStatus {
  state: TargetState;
  /** Epoch ms of the last successful save. */
  savedAt?: number;
  message?: string;
}

export interface SaveDoc {
  id: string;
  name: string;
  /** Opaque serialized document. */
  data: string;
  updatedAt: number;
}

export class NeedsAccessError extends Error {
  constructor(message = 'Access required') {
    super(message);
    this.name = 'NeedsAccessError';
  }
}

export interface RemoteRevision {
  id: string;
  savedAt: number;
  size: number;
  label?: string;
}

/** Adapter an app plugs in. Higher durability wins in the status line. */
export interface SaveTarget {
  kind: TargetKind;
  label: string;
  /** Larger means more durable. */
  durability: number;
  save(doc: SaveDoc): Promise<void>;
  load?(id: string): Promise<SaveDoc | null>;
  revisions?(id: string): Promise<RemoteRevision[]>;
}
