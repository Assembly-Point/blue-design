// CLI for the parity-loop task queue. Run from any worktree:
//   node C:\Users\demersa\Documents\GitHub\apds-parity\scripts\taskq.mjs <command> ...
// Commands: status | list [state] | show <id> | new | claim | beat | done | fail | reap
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Queue } from './taskq-lib.mjs';

// One live queue for every agent: the docs/ folder of the permanent orchestrator worktree
// (sibling of the main checkout, named apds-parity). Override with APDS_QUEUE.
function queueRoot() {
  if (process.env.APDS_QUEUE) return process.env.APDS_QUEUE;
  const here = path.dirname(fileURLToPath(import.meta.url));
  const common = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], {
    cwd: here,
    encoding: 'utf8',
  }).trim();
  return path.join(path.dirname(path.dirname(common)), 'apds-parity', 'docs');
}

const [cmd, ...rest] = process.argv.slice(2);
const flags = {};
const pos = [];
for (let i = 0; i < rest.length; i++) {
  if (rest[i].startsWith('--')) flags[rest[i].slice(2)] = rest[++i] ?? '';
  else pos.push(rest[i]);
}
const q = new Queue(queueRoot());
const out = (s) => process.stdout.write(`${s}\n`);
const bodyFrom = () =>
  flags['body-file'] ? fs.readFileSync(flags['body-file'], 'utf8') : (flags.body ?? '');

switch (cmd) {
  case 'status': {
    const s = q.status();
    out(
      `pending ${s.counts.pending} | working ${s.counts.working} | completed ${s.counts.completed}`,
    );
    for (const w of s.working)
      out(`  ${w.id} [${w.agent}] last beat ${w.beatAgeMin} min ago, ${w.leftMin} min left`);
    break;
  }
  case 'list': {
    for (const st of pos[0] ? [pos[0]] : ['pending', 'working'])
      for (const id of q.ids(st)) {
        const { meta } = q.read(st, id);
        out(`${st}\tp${meta.priority}\t${meta.kind}\t${meta.app}\t${id}`);
      }
    break;
  }
  case 'show': {
    const st = q.find(pos[0]);
    if (!st) process.exit(2);
    out(fs.readFileSync(q.file(st, pos[0]), 'utf8'));
    break;
  }
  case 'new': {
    out(
      q.create({
        kind: flags.kind,
        title: flags.title,
        app: flags.app,
        priority: Number(flags.priority ?? 2),
        budget: Number(flags.budget ?? 30),
        body: bodyFrom(),
      }),
    );
    break;
  }
  case 'claim': {
    const t = q.claim(
      flags.kind ?? 'any',
      flags.agent ?? 'agent',
      new Date(),
      flags.app ?? '',
      flags.id ?? '',
    );
    if (t?.busy) {
      out(`BUSY: you already hold ${t.busy}. Finish it with done or fail before claiming another.`);
      process.exit(4);
    }
    if (!t) {
      out('NO_TASK');
      process.exit(3);
    }
    out(
      `CLAIMED ${t.id}\ndeadline ${t.meta.deadline} (beat every 3 min or you are reaped after 10)\n`,
    );
    out(fs.readFileSync(q.file('working', t.id), 'utf8'));
    break;
  }
  case 'beat': {
    const r = q.beat(pos[0], flags.note ?? '', new Date(), Number(flags.extend ?? 0));
    out(
      r.overdue
        ? `OVERDUE by ${-r.minutesLeft} min: finish or run fail now`
        : `ok, ${r.minutesLeft} min left`,
    );
    break;
  }
  case 'done':
    q.finish(pos[0], { retro: flags.retro ?? '', pr: flags.pr ?? '' });
    out(`completed ${pos[0]}`);
    break;
  case 'fail':
    out(`${pos[0]} -> ${q.release(pos[0], flags.reason ?? 'gave up')}`);
    break;
  case 'reap': {
    const r = q.reap();
    out(
      r.length ? r.map((x) => `${x.id} [${x.agent}] -> ${x.result}`).join('\n') : 'nothing stale',
    );
    break;
  }
  default:
    out('usage: taskq status|list|show|new|claim|beat|done|fail|reap');
    process.exit(1);
}
