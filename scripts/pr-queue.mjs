/**
 * pr-queue.mjs: watches the open pull requests so agents only wake up when there is something to do
 *
 *   node scripts/pr-queue.mjs list              print every open pull request with its verdict
 *   node scripts/pr-queue.mjs wait              block until there is something new, print it as JSON lines, exit
 *   node scripts/pr-queue.mjs refresh <branch>  merge main into a branch and push it, if no file really conflicts
 *   node scripts/pr-queue.mjs fail <sha>        the test failed: do not hold up the others until a new commit
 *   node scripts/pr-queue.mjs hold <n>...       another session lands these: never refresh, report or merge them
 *   node scripts/pr-queue.mjs merge <n> <sha>   squash-merge if <sha> is still the tested commit and main is not red
 *
 * The state (what was already reported) is tmp/pr-queue.json of the folder it runs in.
 * Testing and screenshots are done by agents in their own worktree, with scripts/shot.mjs.
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { newEvents, nextRefresh, verdict } from './pr-queue-lib.mjs';

const REPO = 'Assembly-Point/apds';
const STATE = path.resolve('tmp/pr-queue.json');
const POLL_MS = 60_000;
const run = promisify(execFile);
const gh = async (...args) =>
  (await run('gh', [...args, '-R', REPO], { timeout: 45_000, maxBuffer: 2 ** 25 })).stdout;
const git = async (...args) =>
  (await run('git', args, { timeout: 110_000, maxBuffer: 2 ** 25 })).stdout.trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const FIELDS =
  'number,title,headRefName,headRefOid,author,isDraft,isCrossRepository,mergeable,updatedAt,statusCheckRollup';
const openPrs = async () =>
  JSON.parse(await gh('pr', 'list', '--state', 'open', '--limit', '100', '--json', FIELDS));

const readState = () =>
  fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : { seen: [] };
function saveState(state) {
  fs.mkdirSync(path.dirname(STATE), { recursive: true });
  fs.writeFileSync(STATE, JSON.stringify({ ...state, seen: state.seen.slice(-500) }, null, 2));
}

/**
 * Merges main into a branch without a checkout, and pushes a normal commit (never forced).
 * merge-tree honours .gitattributes, so the append-only files merge here although GitHub reports a conflict.
 * Returns the new commit, or null when a file needs a person or an agent.
 */
async function refresh(branch) {
  await git('fetch', '-q', 'origin', 'main', branch);
  const [main, head] = await Promise.all([
    git('rev-parse', 'origin/main'),
    git('rev-parse', `origin/${branch}`),
  ]);
  let tree;
  try {
    tree = (await git('merge-tree', '--write-tree', main, head)).split('\n')[0];
  } catch (e) {
    if (e.code === 1) return null;
    throw e;
  }
  const message = `chore: merge main into ${branch}`;
  const commit = await git('commit-tree', tree, '-p', head, '-p', main, '-m', message);
  await git('push', '-q', 'origin', `${commit}:refs/heads/${branch}`);
  return commit;
}

async function wait() {
  let failures = 0;
  for (;;) {
    try {
      const state = readState();
      const prs = (await openPrs()).filter((pr) => !state.hold?.includes(pr.number));
      const stale = nextRefresh(prs, state.refreshing, state.skip);
      if (stale) {
        const commit = await refresh(stale.headRefName);
        if (commit) {
          console.error(`refreshed #${stale.number}`);
          saveState({ ...readState(), refreshing: commit });
          await sleep(POLL_MS);
          continue;
        }
      }
      const events = newEvents(prs, state.seen).filter(
        // A stale branch waits for its refresh turn. It is reported only when the merge really conflicts.
        (e) => e.what !== 'conflict' || e.pr === stale,
      );
      failures = 0;
      if (events.length) {
        for (const { what, pr } of events)
          console.log(
            JSON.stringify({
              what,
              number: pr.number,
              sha: pr.headRefOid,
              branch: pr.headRefName,
              title: pr.title,
            }),
          );
        const stuck = events.filter((e) => e.what === 'conflict').map((e) => e.pr.headRefOid);
        // Read again: hold or fail may have run while this poll was waiting on GitHub.
        saveState({
          ...readState(),
          seen: [...state.seen, ...events.map((e) => e.key)],
          skip: [...(state.skip ?? []), ...stuck],
        });
        return;
      }
    } catch (e) {
      // A dropped connection is normal over hours; ten in a row is not, and must not look like a quiet queue.
      failures++;
      console.error(`poll failed (${failures}): ${String(e.message).slice(0, 200)}`);
      if (failures >= 10) process.exit(1);
    }
    await sleep(POLL_MS);
  }
}

async function merge(number, sha) {
  if (!number || !sha) throw new Error('usage: pr-queue.mjs merge <number> <tested sha>');
  if (readState().hold?.includes(Number(number))) throw new Error(`#${number} is on hold`);
  const view = async () => JSON.parse(await gh('pr', 'view', number, '--json', FIELDS));
  let pr = await view();
  // After each merge GitHub answers UNKNOWN until it has worked out the conflicts again.
  for (let i = 0; i < 10 && pr.mergeable === 'UNKNOWN'; i++) {
    await sleep(5_000);
    pr = await view();
  }
  if (pr.headRefOid !== sha) throw new Error(`#${number} moved to ${pr.headRefOid}: test it again`);
  const what = verdict(pr);
  if (what !== 'ready') throw new Error(`#${number} is ${what}, not merged`);
  const runs = JSON.parse(
    await gh(
      'run',
      'list',
      '--workflow',
      'CI',
      '--branch',
      'main',
      '--limit',
      '20',
      '--json',
      'conclusion,url',
    ),
  );
  // Cancelled runs say nothing about main: a newer push replaced them.
  const last = runs.find((r) => r.conclusion === 'success' || r.conclusion === 'failure');
  if (last?.conclusion === 'failure') throw new Error(`main is red, not merged: ${last.url}`);
  await gh('pr', 'merge', number, '--squash', '--delete-branch', '--match-head-commit', sha);
  console.log(`merged #${number}: ${pr.title}`);
}

const [command, ...args] = process.argv.slice(2);
try {
  if (command === 'wait') await wait();
  else if (command === 'merge') await merge(...args);
  else if (command === 'hold' && args.length) {
    const state = readState();
    saveState({ ...state, hold: [...new Set([...(state.hold ?? []), ...args.map(Number)])] });
  } else if (command === 'fail' && args[0]) {
    const state = readState();
    saveState({ ...state, skip: [...(state.skip ?? []), args[0]] });
  } else if (command === 'refresh') console.log((await refresh(args[0])) ?? 'real conflict');
  else if (command === 'list')
    for (const pr of await openPrs()) console.log(`${pr.number} ${verdict(pr)} ${pr.title}`);
  else {
    console.error(
      'usage: pr-queue.mjs list | wait | refresh <branch> | fail <sha> | hold <number>... | merge <number> <sha>',
    );
    process.exitCode = 1;
  }
} catch (e) {
  console.error(String(e.message));
  process.exitCode = 1;
}
