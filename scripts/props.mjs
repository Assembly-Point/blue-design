/**
 * props.mjs: writes dist/design/props.json, the prop tables shown under each component on the wiki.
 *
 * Where it lives: scripts/, run by build.mjs after the site build (also `node scripts/props.mjs`).
 * Problem: the props table must match the TypeScript code, so it is read from the code and not typed by hand.
 * What it does: parses packages/ui/src/*.tsx with @babel/parser (TypeScript 7 no longer exposes the JS compiler API), takes every interface named
 * <Name>Props, and records each member: component, prop, type, required, and its doc comment.
 * Gotcha: the component name is the interface name without "Props"; a missing interface yields no table.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from '@babel/parser';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'packages/ui/src');

/** Returns one row per prop of every <Name>Props interface in the given source text. */
export function propsFromSource(fileName, text) {
  const ast = parse(text, { sourceType: 'module', plugins: ['typescript', 'jsx'] });
  const rows = [];
  for (const stmt of ast.program.body) {
    const decl = stmt.type === 'ExportNamedDeclaration' ? stmt.declaration : stmt;
    if (!decl || decl.type !== 'TSInterfaceDeclaration' || !decl.id.name.endsWith('Props'))
      continue;
    const component = decl.id.name.slice(0, -'Props'.length);
    for (const member of decl.body.body) {
      if (member.type !== 'TSPropertySignature' || member.key.type !== 'Identifier') continue;
      const doc = (member.leadingComments ?? [])
        .filter((c) => c.type === 'CommentBlock' && c.value.startsWith('*'))
        .map((c) =>
          c.value
            .split('\n')
            .map((line) => line.replace(/^\s*\*?\s?/, '').trim())
            .filter((line) => line && !line.startsWith('@'))
            .join(' '),
        )
        .join(' ')
        .trim();
      const ann = member.typeAnnotation?.typeAnnotation;
      rows.push({
        component,
        prop: member.key.name,
        type: ann ? text.slice(ann.start, ann.end) : 'any',
        required: !member.optional,
        doc,
      });
    }
  }
  return rows;
}

/** Reads every component source under packages/ui/src and returns all prop rows, sorted. */
export function buildProps(srcDir = SRC) {
  const rows = [];
  for (const file of readdirSync(srcDir).sort()) {
    if (!file.endsWith('.tsx') || file.endsWith('.test.tsx')) continue;
    rows.push(...propsFromSource(file, readFileSync(join(srcDir, file), 'utf8')));
  }
  return rows.sort(
    (a, b) => a.component.localeCompare(b.component) || a.prop.localeCompare(b.prop),
  );
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = join(ROOT, 'dist/design/props.json');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(buildProps(), null, 2));
  console.log(`props.json written: ${out}`);
}
