export type TargetKind = 'local' | 'cloud' | 'drive';
export type TargetState = 'off' | 'saving' | 'saved' | 'error' | 'needs-access';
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
