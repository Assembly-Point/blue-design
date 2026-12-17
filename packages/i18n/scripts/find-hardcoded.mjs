#!/usr/bin/env node
/**
 * find-hardcoded.mjs: a quick scanner that finds English text typed straight into JSX/TSX
 *
 * Context: CLAUDE rules say all visible text lives in the message catalogs (French and English),
 * never hardcoded in a component. Reviewers miss stray strings, so this script runs over a
 * folder and lists each suspicious line before it reaches the French or English user.
 * What it checks: attributes that carry text (title, placeholder, aria-label, alt, label,
 * aria-description), text between tags on one line, and capitalised lines of plain text inside a
 * multi-line element. Code, imports and comments are skipped.
 * Usage: node packages/i18n/scripts/find-hardcoded.mjs <folder> [--json]. It exits with 1 when it
 * finds anything, so CI can fail on it.
 * Gotcha: it is a heuristic, not a parser. Silence a deliberate line (a brand name, a code sample)
 * with a trailing "// i18n-ignore" comment. Test files and tmp/ are skipped.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const ATTRS = ['title', 'placeholder', 'aria-label', 'alt', 'label', 'aria-description'];
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', 'tmp']);

/** Pure: returns [{line, kind, text}] for one file's source. */
export function scan(source) {
  const found = [];
  const lines = source.split('\n');
  const hasLetters = (s) => /\p{L}{2,}/u.test(s);
  lines.forEach((line, i) => {
    if (line.includes('i18n-ignore')) return;
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('import '))
      return;
    // Attributes: title="Save" or title={'Save'}
    for (const attr of ATTRS) {
      const re = new RegExp(
        `(?:^|\\s)${attr}=(?:"([^"{}]*)"|\\{\\s*['"\`]([^'"\`$]*)['"\`]\\s*\\})`,
        'g',
      );
      for (const m of line.matchAll(re)) {
        const text = m[1] ?? m[2] ?? '';
        if (hasLetters(text)) found.push({ line: i + 1, kind: attr, text });
      }
    }
    // Text between tags on one line: >Save<
    for (const m of line.matchAll(/>([^<>{}]+)</g)) {
      const text = m[1].trim();
      if (hasLetters(text) && !/^[=!&|?:;,.)(\][]/.test(text))
        found.push({ line: i + 1, kind: 'text', text });
    }
    // A line that is only text inside a multi-line element
    if (
      /^[\p{L}][^<>{}=;]*$/u.test(trimmed) &&
      hasLetters(trimmed) &&
      !/^(const|let|var|return|export|function|if|else|case|default|type|interface|await|throw)\b/.test(
        trimmed,
      ) &&
      /^[\p{Lu}]/u.test(trimmed)
    ) {
      found.push({ line: i + 1, kind: 'text', text: trimmed });
    }
  });
  return found;
}

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (['.tsx', '.jsx'].includes(extname(name)) && !/\.(test|spec)\./.test(name)) yield path;
  }
}

function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const root = args.find((a) => !a.startsWith('--'));
  if (!root) {
    console.error('Usage: node find-hardcoded.mjs <folder> [--json]');
    process.exit(2);
  }
  const results = [];
  for (const file of walk(root)) {
    for (const hit of scan(readFileSync(file, 'utf8'))) {
      results.push({ file: relative(process.cwd(), file), ...hit });
    }
  }
  if (json) console.log(JSON.stringify(results, null, 2));
  else {
    for (const r of results) console.log(`${r.file}:${r.line}  [${r.kind}]  ${r.text}`);
    console.log(`\n${results.length} hardcoded string(s) in ${root}`);
  }
  process.exit(results.length ? 1 : 0);
}

import { fileURLToPath } from 'node:url';

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
