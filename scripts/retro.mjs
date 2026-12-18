// Prints evidence for the /proud command: recent handoff retros, repeated friction,
// unfinished follow-ups and this branch's commits. Read-only.
//   node scripts/retro.mjs [--last 30]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openFollowUps, parseRetro, repeatedFriction } from './retro-lib.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = process.argv.indexOf('--last');
const last = arg > 0 ? Number(process.argv[arg + 1]) || 30 : 30;

const dir = path.join(root, 'handoffs');
const files = fs
  .readdirSync(dir)
  .filter((f) => /^\d{4}-\d{2}-\d{2}-\d{4}-.+\.md$/.test(f))
  .sort()
  .slice(-last);

const parsed = files.map((file) => ({
  file,
  retro: parseRetro(fs.readFileSync(path.join(dir, file), 'utf8')),
}));
const retros = parsed.filter((r) => r.retro);

const out = [];
out.push(`## Handoffs read: ${files.length}, with a filled Retro: ${retros.length}`);

// Silent gaps hide lessons: name every handoff the digest could not learn from.
// verify-* and review-* handoffs are audits, not tasks, so they carry no Retro.
const missing = parsed
  .filter((r) => !r.retro && !/-(verify|review)-/.test(r.file))
  .map((r) => r.file);
out.push('\n## Handoffs with no Retro section (fill it in or the lesson is lost)');
out.push(missing.length ? missing.map((f) => `- ${f}`).join('\n') : '- none');

out.push('\n## Repeated friction ("Wasted time on", 2+ handoffs)');
const friction = repeatedFriction(retros);
out.push(
  friction.length
    ? friction.map((f) => `- ${f.word}: ${f.files.join(', ')}`).join('\n')
    : '- none found',
);

out.push('\n## Not perfect, with a follow-up');
const open = openFollowUps(retros);
out.push(open.length ? open.map((o) => `- ${o.file}: ${o.followUp}`).join('\n') : '- none');

out.push('\n## "Faster next time" ideas not yet scripted');
const ideas = retros.filter((r) => r.retro['Faster next time']);
out.push(
  ideas.length
    ? ideas.map((r) => `- ${r.file}: ${r.retro['Faster next time']}`).join('\n')
    : '- none',
);

try {
  const log = execFileSync('git', ['log', '--oneline', '-n', '15'], {
    cwd: root,
    encoding: 'utf8',
  }).trim();
  out.push(`\n## Recent commits\n${log}`);
} catch {
  out.push('\n## Recent commits\n- git log unavailable');
}

console.log(out.join('\n'));
