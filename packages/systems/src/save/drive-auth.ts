/**
 * drive-auth.ts: Google Identity Services token for the Drive save target (drive.file only)
 *
 * Context: the Drive target needs an OAuth access token. Google Identity Services (GIS) hands one out
 * in a popup (the first consent) and can renew it silently while the user's Google session is alive.
 * What it implements: readDriveClientId() reads VITE_GOOGLE_CLIENT_ID from the build; with no id the
 * consent button must be disabled (signIn rejects with NotConfiguredError). createDriveAuth() asks for
 * DRIVE_SCOPE with prompt 'consent' on sign-in, then renews the token quietly (prompt '') a margin before
 * it expires. A failed quiet renewal drops the token, so the next save asks the user to sign in again.
 * Gotcha: the GIS script and timers are injected, so tests run with fake timers and no network.
 */
import { DRIVE_SCOPE } from './drive';
import { NeedsAccessError } from './types';

export interface TokenResponse {
  access_token?: string;
  expires_in?: number;
  error?: string;
}

export interface GisTokenClient {
  requestAccessToken(opts?: { prompt?: string }): void;
}

export interface GisGoogle {
  accounts: {
    oauth2: {
      initTokenClient(cfg: {
        client_id: string;
        scope: string;
        callback: (r: TokenResponse) => void;
        error_callback?: (e: { type?: string }) => void;
      }): GisTokenClient;
    };
  };
}

export class NotConfiguredError extends Error {
  constructor() {
    super('Google Drive is not configured: VITE_GOOGLE_CLIENT_ID is missing');
    this.name = 'NotConfiguredError';
  }
}

/** The OAuth client id from the build (VITE_GOOGLE_CLIENT_ID), or null when it is not set. */
export function readDriveClientId(source: Record<string, unknown>): string | null {
  const id = source.VITE_GOOGLE_CLIENT_ID;
  return typeof id === 'string' && id.trim() !== '' ? id.trim() : null;
}

export interface DriveAuthOptions {
  clientId: string | null;
  /** Resolves the GIS library (window.google) once it has loaded. */
  loadGoogle: () => Promise<GisGoogle>;
  now?: () => number;
  setTimer?: (fn: () => void, ms: number) => unknown;
  clearTimer?: (handle: unknown) => void;
  /** Renew this long before the token expires. */
  refreshMarginMs?: number;
}

export interface DriveAuth {
  readonly configured: boolean;
  /** A live access token, or null when the user must sign in again. */
  token(): string | null;
  /** The token for the Drive API port; throws NeedsAccessError when there is none. */
  requireToken(): string;
  /** Interactive consent (popup). Resolves once a token arrives. */
  signIn(): Promise<void>;
  signOut(): void;
  dispose(): void;
}

const DEFAULT_MARGIN_MS = 60_000;

export function createDriveAuth(opts: DriveAuthOptions): DriveAuth {
  const now = opts.now ?? (() => Date.now());
  const setTimer = opts.setTimer ?? ((fn, ms) => setTimeout(fn, ms));
  const clearTimer = opts.clearTimer ?? ((h) => clearTimeout(h as ReturnType<typeof setTimeout>));
  const margin = opts.refreshMarginMs ?? DEFAULT_MARGIN_MS;
  let accessToken: string | null = null;
  let expiresAt = 0;
  let timer: unknown;
  let client: GisTokenClient | null = null;
  let pending: { resolve: () => void; reject: (e: Error) => void } | null = null;

  const schedule = (ms: number) => {
    clearTimer(timer);
    timer = setTimer(
      () => {
        // Quiet renewal: prompt '' asks Google for a token without showing a popup.
        client?.requestAccessToken({ prompt: '' });
      },
      Math.max(0, ms),
    );
  };

  const onToken = (r: TokenResponse) => {
    if (!r.access_token || r.error) {
      accessToken = null;
      clearTimer(timer);
      pending?.reject(new NeedsAccessError());
      pending = null;
      return;
    }
    accessToken = r.access_token;
    const lifetime = (r.expires_in ?? 3600) * 1000;
    expiresAt = now() + lifetime;
    schedule(lifetime - margin);
    pending?.resolve();
    pending = null;
  };

  const ensureClient = async (): Promise<GisTokenClient> => {
    if (client) return client;
    if (!opts.clientId) throw new NotConfiguredError();
    const google = await opts.loadGoogle();
    client = google.accounts.oauth2.initTokenClient({
      client_id: opts.clientId,
      scope: DRIVE_SCOPE,
      callback: onToken,
      error_callback: () => onToken({ error: 'popup_failed' }),
    });
    return client;
  };

  const token = (): string | null =>
    accessToken !== null && now() < expiresAt ? accessToken : null;

  return {
    configured: opts.clientId !== null,
    token,
    requireToken() {
      const t = token();
      if (!t) throw new NeedsAccessError();
      return t;
    },
    async signIn() {
      const c = await ensureClient();
      await new Promise<void>((resolve, reject) => {
        pending = { resolve, reject };
        c.requestAccessToken({ prompt: 'consent' });
      });
    },
    signOut() {
      accessToken = null;
      expiresAt = 0;
      clearTimer(timer);
    },
    dispose() {
      clearTimer(timer);
      pending = null;
    },
  };
}
