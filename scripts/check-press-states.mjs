// Fails when a control has a hover background but no press state, or when hover or press moves or
// resizes it. AGENTS.md: hover, press and selection change colour only, and every state is designed.
// A class string with `hover:bg-*` must also carry an `active:*` class, so a tap on a phone (where
// hover never fires) still shows feedback. `hover:scale-*`, `hover:translate-*` and their `active:`
// twins are refused outright.
// Run: node scripts/check-press-states.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

const STRING = /(['"`])((?:(?!\1)[^\\\n]|\\.)*)\1/g;
const HOVER_BG = /(?:^|\s)hover:(?:[\w-]+:)*bg-(?!transparent(?:\s|$))\S+/;
const HAS_PRESS = /(?:^|\s)(?:[\w-]+:)*active:\S+/;
const MOVES = /(?:^|\s)(?:[\w-]+:)*(?:hover|active):(?:[\w-]+:)*-?(?:scale|translate|rotate)-\S+/;

/** Problems in one file's source: `{ line, reason, text }` for each offending class string. */
export function findPressProblems(source) {
  const out = [];
  for (const m of source.matchAll(STRING)) {
    const body = m[2];
    if (!body.includes('hover:') && !body.includes('active:')) continue;
    const line = source.slice(0, m.index).split('\n').length;
    if (MOVES.test(body)) out.push({ line, reason: 'hover or press moves or resizes', text: body });
    else if (HOVER_BG.test(body) && !HAS_PRESS.test(body))
      out.push({ line, reason: 'hover background without a press state', text: body });
  }
  return out;
}

function* tsxFiles(dir) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* tsxFiles(p);
    else if (name.endsWith('.tsx') && !/\.(test|spec)\.tsx$/.test(name)) yield p;
  }
}

/** Every problem under packages/, as `path:line reason`. */
export function scan(dir = join(root, 'packages')) {
  const all = [];
  for (const f of tsxFiles(dir))
    for (const p of findPressProblems(readFileSync(f, 'utf8')))
      all.push(`${relative(root, f).replaceAll('\\', '/')}:${p.line} ${p.reason}`);
  return all;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const problems = scan();
  if (problems.length) {
    console.error('Press states: add an active: class next to the hover background, colour only.');
    for (const p of problems) console.error(`  ${p}`);
    process.exit(1);
  }
  console.log('ok: every hover background has a press state');
}
