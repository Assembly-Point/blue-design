/**
 * roadmap.ts: the data and rules behind the public roadmap and its votes
 * The roadmap lets visitors vote for features, and this file holds the rules that keep those votes honest.
 * Each voter is either a signed-in account or an anonymous browser identified by a random cookie, and chooseVoter picks which one applies.
 * MAX_VOTES_PER_VOTER caps how many items one voter can support, so no one can flood the list.
 * ensureSeeded fills the table with the starting items the first time, and listRoadmap returns them with the vote counts for the caller.
 * setVote and setStatus make the two changes: a person toggles a vote, and an admin moves an item between todo, doing and done.
 * Never trust a voter id sent by the client in a header: that was the Blue List flaw (anyone could pick any id). The id is the signed-in user, or a server-issued cookie.
 */

import seed from '../../../../site/roadmap.json';
import { randomToken } from './crypto';
import type { SystemEnv } from './env';

export const VOTER_COOKIE = 'blue_design_voter';
export const VOTER_ID = /^[A-Za-z0-9_-]{32}$/;
export const MAX_VOTES_PER_VOTER = 40;
export type RoadmapStatusValue = 'todo' | 'doing' | 'done';

export const newAnonymousVoterId = (): string => randomToken(24);

export interface Voter {
  key: string;
  kind: 'user' | 'anonymous';
  /** Set when a fresh anonymous id was minted and must be sent as a cookie. */
  issue: string | null;
}

/** Voter key from the verified session, else the anonymous cookie, else a freshly issued id. */
export function chooseVoter(userSub: string | null, anonCookie: string | undefined): Voter {
  if (userSub) return { key: `u:${userSub}`, kind: 'user', issue: null };
  if (anonCookie && VOTER_ID.test(anonCookie))
    return { key: `a:${anonCookie}`, kind: 'anonymous', issue: null };
  const id = newAnonymousVoterId();
  return { key: `a:${id}`, kind: 'anonymous', issue: id };
}

const fnv = (s: string): string => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(36);
};

const mapStatus = (s: string): RoadmapStatusValue =>
  s === 'done' ? 'done' : s === 'doing' ? 'doing' : 'todo';

interface SeedItem {
  g: string;
  t: string;
  s: string;
  src?: string;
}

export function seedItems(now: number) {
  return (seed.items as SeedItem[]).map((it, i) => ({
    id: `r-${fnv(`${it.g}|${it.t}`)}`,
    group: it.g,
    title: it.t,
    status: mapStatus(it.s),
    src: it.src ?? null,
    sort: i,
    now,
  }));
}

/** Fills the table from site/roadmap.json the first time it is read. Safe to race (INSERT OR IGNORE). */
export async function ensureSeeded(env: SystemEnv, now = Date.now()): Promise<void> {
  const row = await env.DB.prepare('SELECT COUNT(*) AS n FROM roadmap_items').first<{
    n: number;
  }>();
  if ((row?.n ?? 0) > 0) return;
  const insert = env.DB.prepare(
    `INSERT OR IGNORE INTO roadmap_items (id, grp, title, status, src, sort, created_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?7)`,
  );
  await env.DB.batch(
    seedItems(now).map((s) => insert.bind(s.id, s.group, s.title, s.status, s.src, s.sort, s.now)),
  );
}

interface ItemRow {
  id: string;
  grp: string;
  title: string;
  status: RoadmapStatusValue;
  src: string | null;
  votes: number;
  voted: number;
}

export async function listRoadmap(env: SystemEnv, voterKey: string, status?: RoadmapStatusValue) {
  await ensureSeeded(env);
  const { results } = await env.DB.prepare(
    `SELECT i.id, i.grp, i.title, i.status, i.src,
       (SELECT COUNT(*) FROM roadmap_votes v WHERE v.item_id = i.id) AS votes,
       EXISTS (SELECT 1 FROM roadmap_votes v WHERE v.item_id = i.id AND v.voter = ?1) AS voted
     FROM roadmap_items i WHERE (?2 IS NULL OR i.status = ?2) ORDER BY i.sort`,
  )
    .bind(voterKey, status ?? null)
    .all<ItemRow>();
  const items = results.map((r) => ({
    id: r.id,
    group: r.grp,
    title: r.title,
    status: r.status,
    src: r.src,
    votes: r.votes,
    voted: r.voted === 1,
  }));
  const counts = { todo: 0, doing: 0, done: 0 };
  const c = await env.DB.prepare(
    'SELECT status, COUNT(*) AS n FROM roadmap_items GROUP BY status',
  ).all<{
    status: RoadmapStatusValue;
    n: number;
  }>();
  for (const r of c.results) counts[r.status] = r.n;
  return { items, counts };
}

export type VoteOutcome =
  | { ok: true; id: string; votes: number; voted: boolean }
  | { ok: false; reason: 'not-found' | 'closed' | 'limit' };

/** Idempotent: sets the vote to the wanted state and returns the new truth for optimistic UIs. */
export async function setVote(
  env: SystemEnv,
  id: string,
  voterKey: string,
  wanted: boolean,
  now = Date.now(),
): Promise<VoteOutcome> {
  await ensureSeeded(env);
  const item = await env.DB.prepare('SELECT status FROM roadmap_items WHERE id = ?')
    .bind(id)
    .first<{
      status: RoadmapStatusValue;
    }>();
  if (!item) return { ok: false, reason: 'not-found' };
  if (item.status === 'done') return { ok: false, reason: 'closed' };
  if (wanted) {
    const mine = await env.DB.prepare('SELECT COUNT(*) AS n FROM roadmap_votes WHERE voter = ?')
      .bind(voterKey)
      .first<{ n: number }>();
    const already = await env.DB.prepare(
      'SELECT 1 AS x FROM roadmap_votes WHERE item_id = ? AND voter = ?',
    )
      .bind(id, voterKey)
      .first();
    if (!already && (mine?.n ?? 0) >= MAX_VOTES_PER_VOTER) return { ok: false, reason: 'limit' };
    await env.DB.prepare(
      'INSERT OR IGNORE INTO roadmap_votes (item_id, voter, created_at) VALUES (?, ?, ?)',
    )
      .bind(id, voterKey, now)
      .run();
  } else {
    await env.DB.prepare('DELETE FROM roadmap_votes WHERE item_id = ? AND voter = ?')
      .bind(id, voterKey)
      .run();
  }
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM roadmap_votes WHERE item_id = ?')
    .bind(id)
    .first<{ n: number }>();
  return { ok: true, id, votes: n?.n ?? 0, voted: wanted };
}

export async function setStatus(
  env: SystemEnv,
  id: string,
  status: RoadmapStatusValue,
  now = Date.now(),
) {
  const r = await env.DB.prepare('UPDATE roadmap_items SET status = ?, updated_at = ? WHERE id = ?')
    .bind(status, now, id)
    .run();
  return (r.meta.changes ?? 0) > 0;
}
