/**
 * account-erase.ts: removes what one person saved in D1, either their documents only or the whole account.
 * ACCOUNT_TABLES is the single list of tables that hold rows of an account. A new table with personal rows must be
 * added there, and the /privacy page (apps/site/src/catalog.privacy.ts) must keep matching it.
 * The deletes run in one batch, so a failure leaves nothing half done.
 * Gotcha: deploying does not run the D1 migrations, so a table can be missing in production. Only tables that exist
 * are used, because one missing table would fail the batch and nobody could delete their account.
 */
import type { SystemEnv } from './env';

interface OwnedTable {
  table: string;
  column: string;
  /** How the table writes the account id. */
  key: (sub: string) => string;
}
const same = (sub: string) => sub;

/** Saved documents (keyboard shortcuts, cloud saves) and their older versions. */
const DOC_TABLES: readonly OwnedTable[] = [
  { table: 'docs', column: 'owner', key: same },
  { table: 'doc_versions', column: 'owner', key: same },
];

const ACCOUNT_TABLES: readonly OwnedTable[] = [
  ...DOC_TABLES,
  // Same key as chooseVoter in roadmap.ts: signed-in votes are stored as u:<sub>.
  { table: 'roadmap_votes', column: 'voter', key: (sub) => `u:${sub}` },
  { table: 'sign_in_events', column: 'user_id', key: same },
  { table: 'system_sessions', column: 'user_sub', key: same },
  { table: 'system_users', column: 'sub', key: same },
];

/** Deletes the person's rows from each listed table that exists. Returns the rows removed per table. */
async function erase(
  db: D1Database,
  sub: string,
  tables: readonly OwnedTable[],
): Promise<Record<string, number>> {
  const { results } = await db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
    .all<{ name: string }>();
  const existing = new Set(results.map((r) => r.name));
  const used = tables.filter((t) => existing.has(t.table));
  if (used.length === 0) return {};
  const done = await db.batch(
    used.map((t) => db.prepare(`DELETE FROM ${t.table} WHERE ${t.column} = ?`).bind(t.key(sub))),
  );
  return Object.fromEntries(used.map((t, i) => [t.table, done[i]?.meta.changes ?? 0]));
}

/** Erases the account: profile, sessions, sign-in history, saved documents and roadmap votes. */
export async function deleteUserAccount(env: SystemEnv, sub: string): Promise<void> {
  await erase(env.DB, sub, ACCOUNT_TABLES);
}

/** Removes every document `sub` saved, older versions included. Returns how many documents there were. */
export async function deleteOwnDocs(db: D1Database, sub: string): Promise<number> {
  return (await erase(db, sub, DOC_TABLES)).docs ?? 0;
}
