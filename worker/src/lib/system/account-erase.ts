/**
 * account-erase.ts: removes one person's account from D1.
 * Deletes every session row of the account, then the profile row, in one batch so a failure leaves nothing half done.
 * The sign-in history table is not written yet, so it is not listed here; add it when it exists.
 */
import type { SystemEnv } from './env';

export async function deleteUserAccount(env: SystemEnv, sub: string): Promise<number> {
  const results = await env.DB.batch([
    env.DB.prepare('DELETE FROM system_sessions WHERE user_sub = ?').bind(sub),
    env.DB.prepare('DELETE FROM system_users WHERE sub = ?').bind(sub),
  ]);
  // The batch always returns one result per statement; the session delete is first.
  return results[0]?.meta.changes ?? 0;
}
