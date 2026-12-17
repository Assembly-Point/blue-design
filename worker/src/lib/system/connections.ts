/**
 * connections.ts: the third-party grants an account holds on this server, for the Connected services list
 * The only grant the server holds is the Google sign-in, with the scopes in GOOGLE_SIGNIN_SCOPES.
 * Its connectedAt is the oldest live session, so the date matches when this account first signed in on a live device.
 * Google Drive is not listed: its access token lives in the browser (Google Identity Services), never on the server.
 * Disconnecting the sign-in ends every session of the account; the grant itself stays at Google until removed there.
 */

import type { SystemEnv } from './env';
import { GOOGLE_SIGNIN_SCOPES } from './google';

export const GOOGLE_CONNECTION_ID = 'google';

export interface Connection {
  id: string;
  name: string;
  scopes: string[];
  connectedAt: number;
}

export async function listConnections(
  env: SystemEnv,
  sub: string,
  nowMs = Date.now(),
): Promise<Connection[]> {
  const row = await env.DB.prepare(
    `SELECT MIN(created_at) AS since FROM system_sessions
     WHERE user_sub = ? AND revoked_at IS NULL AND expires_at > ?`,
  )
    .bind(sub, nowMs)
    .first<{ since: number | null }>();
  if (row?.since == null) return [];
  return [
    {
      id: GOOGLE_CONNECTION_ID,
      name: 'Google',
      scopes: [...GOOGLE_SIGNIN_SCOPES],
      connectedAt: row.since,
    },
  ];
}
