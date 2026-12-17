// Fetch, merge origin/main, check, push. Usage: node scripts/sync.mjs [--mine path ...] [--no-check]
// Refuses to merge when incoming changes touch a dirty file that is not yours (--mine).
import { execFileSync, spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const mine = [];
let check = true;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--mine')
    while (args[i + 1] && !args[i + 1].startsWith('--')) mine.push(args[++i]);
  else if (args[i] === '--no-check') check = false;
}
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const tryGit = (...a) => spawnSync('git', a, { encoding: 'utf8', stdio: 'inherit' }).status === 0;
const rerun = `node scripts/sync.mjs${mine.length ? ` --mine ${mine.join(' ')}` : ''}`;
const fail = (msg) => {
  console.error(`\nsync stopped: ${msg}\nRe-run after fixing: ${rerun}`);
  process.exit(1);
};

for (let attempt = 1; attempt <= 3; attempt++) {
  git('fetch', 'origin');
  const dirty = git('status', '--porcelain')
    .split('\n')
    .filter(Boolean)
    .map((l) => l.slice(3).replace(/^"|"$/g, ''));
  const incoming = git('diff', '--name-only', 'HEAD', 'origin/main').split('\n').filter(Boolean);
  const clash = dirty.filter((f) => incoming.includes(f) && !mine.some((m) => f.startsWith(m)));
  if (clash.length)
    fail(`incoming changes touch files that are not yours:\n  ${clash.join('\n  ')}`);
  if (!tryGit('merge', '--ff-only', 'origin/main') && !tryGit('merge', 'origin/main')) {
    const conflicts = git('diff', '--name-only', '--diff-filter=U');
    fail(
      `merge conflicts, resolve each on its merits (never take a whole side):\n  ${conflicts.split('\n').join('\n  ')}`,
    );
  }
  if (check && !tryGit('--version')) fail('git missing');
  if (check) {
    const r = spawnSync('npm', ['run', 'check'], { stdio: 'inherit', shell: true });
    if (r.status !== 0) fail('npm run check failed');
  }
  if (tryGit('push', 'origin', 'main')) {
    console.log('\nsync done');
    process.exit(0);
  }
  console.log(`push rejected, retrying (${attempt}/3)`);
}
fail('push rejected 3 times');
