import { describe, expect, it } from 'vitest';
import { deleteOwnDocs, deleteUserAccount } from './account-erase';
import type { SystemEnv } from './env';
import { chooseVoter } from './roadmap';
import { fakeEnv } from './testing';

const TABLES = {
  docs: 'owner',
  doc_versions: 'owner',
  roadmap_votes: 'voter',
  system_sessions: 'user_sub',
  system_users: 'sub',
};

async function fill(env: SystemEnv, sub: string) {
  const run = (sql: string, ...p: unknown[]) =>
    env.DB.prepare(sql)
      .bind(...p)
      .run();
  await run('INSERT INTO system_users VALUES (?, ?, NULL, NULL, NULL, 1, 1)', sub, `${sub}@x.test`);
  await run('INSERT INTO system_sessions VALUES (?, ?, ?, 1, 1, 9, NULL)', `s-${sub}`, sub, 'PC');
  await run('INSERT INTO docs VALUES (?, ?, ?, ?, 2)', sub, 'shortcuts', 'Shortcuts', '{}');
  await run('INSERT INTO doc_versions VALUES (?, ?, 1, ?, ?)', sub, 'shortcuts', 'Shortcuts', '{}');
  await run('INSERT INTO roadmap_votes VALUES (?, ?, 1)', 'item', `u:${sub}`);
}

/** Every row left, as "table:key". */
async function left(env: SystemEnv) {
  const out: string[] = [];
  for (const [table, column] of Object.entries(TABLES)) {
    const { results } = await env.DB.prepare(`SELECT ${column} AS k FROM ${table}`).all<{
      k: string;
    }>();
    out.push(...results.map((r) => `${table}:${r.k}`));
  }
  return out.sort();
}
const allOf = (sub: string) =>
  Object.keys(TABLES)
    .map((t) => `${t}:${t === 'roadmap_votes' ? `u:${sub}` : sub}`)
    .sort();

describe('deleteUserAccount', () => {
  it('erases everything of that person and nothing of anyone else', async () => {
    const env = await fakeEnv();
    await fill(env, 'ana');
    await fill(env, 'bob');
    await deleteUserAccount(env, 'ana');
    expect(await left(env)).toEqual(allOf('bob'));
  });

  it('still erases the account when a table was never created', async () => {
    const env = await fakeEnv();
    await fill(env, 'ana');
    await env.DB.prepare('DROP TABLE doc_versions').run();
    await deleteUserAccount(env, 'ana');
    const row = await env.DB.prepare('SELECT COUNT(*) AS n FROM system_users').first();
    expect(row).toEqual({ n: 0 });
  });

  it('matches the voter key the roadmap writes', () => {
    expect(chooseVoter('ana', undefined).key).toBe('u:ana');
  });
});

describe('deleteOwnDocs', () => {
  it('removes the documents and their versions, and keeps the account', async () => {
    const env = await fakeEnv();
    await fill(env, 'ana');
    expect(await deleteOwnDocs(env.DB, 'ana')).toBe(1);
    expect(await left(env)).toEqual([
      'roadmap_votes:u:ana',
      'system_sessions:ana',
      'system_users:ana',
    ]);
  });
});
