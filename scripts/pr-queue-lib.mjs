/**
 * pr-queue-lib.mjs: the decisions of the pull request queue, with no network or disk access
 * pr-queue.mjs fetches the pull requests and asks these functions what to do with each one.
 * A verdict is one of: ready, red, conflict, waiting, draft, foreign.
 */

/** Only branches of this repository written by these accounts may be run or merged: their code runs on this computer. */
export const TRUSTED = new Set(['AldeRoberge']);

/** A red or conflicting branch is left to its own session until nobody pushed for this long. */
export const IDLE_MS = 20 * 60 * 1000;

/** GitHub lists a check twice when it ran twice: keep the newest run of each name. */
function latestChecks(rollup) {
  const byName = new Map();
  for (const c of rollup ?? []) {
    const name = c.name ?? c.context;
    const prev = byName.get(name);
    if (!prev || (c.startedAt ?? '') >= (prev.startedAt ?? '')) byName.set(name, c);
  }
  return [...byName.values()];
}

export function verdict(pr) {
  if (pr.isCrossRepository || !TRUSTED.has(pr.author?.login)) return 'foreign';
  if (pr.isDraft) return 'draft';
  if (pr.mergeable === 'CONFLICTING') return 'conflict';
  const results = latestChecks(pr.statusCheckRollup).map((c) => c.conclusion || c.state || '');
  if (results.some((r) => ['FAILURE', 'ERROR', 'TIMED_OUT', 'STARTUP_FAILURE'].includes(r)))
    return 'red';
  // No check at all is not green: CI may not have started yet.
  if (pr.mergeable !== 'MERGEABLE' || !results.length) return 'waiting';
  return results.every((r) => r === 'SUCCESS') ? 'ready' : 'waiting';
}

/**
 * The one conflicting pull request to bring up to date now, or undefined.
 * GitHub ignores `merge=union`, so every merge marks all the others as conflicting on CHANGELOG.md alone.
 * One at a time: each refresh costs a CI run, and the next merge would make the other runs useless.
 * `skip` lists commits that must not hold up the queue: a failed test, or a conflict already reported.
 */
export function nextRefresh(all, refreshing, skip = [], now = Date.now()) {
  const prs = all.filter((pr) => !skip.includes(pr.headRefOid));
  if (prs.some((pr) => verdict(pr) === 'ready')) return;
  const current = prs.find((pr) => pr.headRefOid === refreshing);
  if (current && verdict(current) === 'waiting') return;
  return prs
    .filter((pr) => verdict(pr) === 'conflict' && now - Date.parse(pr.updatedAt) >= IDLE_MS)
    .sort((a, b) => a.number - b.number)[0];
}

/** Events not reported yet. `seen` holds one key per pull request, commit and verdict. */
export function newEvents(prs, seen, now = Date.now()) {
  const events = [];
  for (const pr of prs) {
    const what = verdict(pr);
    if (what === 'waiting' || what === 'draft') continue;
    const idle = now - Date.parse(pr.updatedAt) >= IDLE_MS;
    if ((what === 'red' || what === 'conflict') && !idle) continue;
    const key = `${pr.number}:${pr.headRefOid}:${what}`;
    if (!seen.includes(key)) events.push({ key, what, pr });
  }
  return events;
}
