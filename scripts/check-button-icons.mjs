/**
 * check-button-icons.mjs: fails when a <Button> with a label has no icon.
 *
 * Where it lives: scripts/, run by scripts/check.mjs (so by npm run check and CI).
 * Problem: Blue Design puts an icon on every button, but nothing enforced it, so labelled buttons without an
 * icon kept appearing (the filter chips on the Issues demo, option pickers, preset lists).
 * What it does: parses every .tsx under packages/ and apps/ with @babel/parser and reports each
 * <Button> (from @blue-design/ui) that has children but no `icon` prop. A <Button {...props}> is skipped
 * because the spread may carry the icon. Tests and the look-alike library demos (apps/site/src/demos, which
 * copy other libraries' own buttons on purpose) are not scanned.
 * A baseline lists the files that still had icon-less buttons when the check was added; the counts may only shrink.
 * Usage: node scripts/check-button-icons.mjs [--list] [--update]
 *   --list    print every icon-less button as file:line
 *   --update  rewrite the baseline after fixing some (never to add a new one)
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { parse } from '@babel/parser';
import { isEntryPoint } from './entry-point.mjs';

const BASELINE = 'scripts/check-button-icons.baseline.json';
// LiveDemos.tsx pairs Blue Design with look-alikes of other libraries, whose own buttons have no icons.
const SKIP = /(\.test\.|\.d\.ts|apps\/site\/src\/demos\/|apps\/site\/src\/LiveDemos\.tsx)/;

function files(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist') continue;
    const p = `${dir}/${name}`;
    if (statSync(p).isDirectory()) files(p, out);
    else if (p.endsWith('.tsx') && !SKIP.test(p)) out.push(p);
  }
  return out;
}

const hasLabel = (children) =>
  children.some((c) => (c.type === 'JSXText' ? c.value.trim().length > 0 : true));

/** True when any child (also inside {...} expressions) is a JSX element or an `icon` value: an icon, an image or a wrapper. */
function containsElement(node) {
  if (!node || typeof node !== 'object') return false;
  if (Array.isArray(node)) return node.some(containsElement);
  if (node.type === 'JSXElement' || node.type === 'JSXFragment') return true;
  if (node.type === 'Identifier' && /icon/i.test(node.name)) return true;
  return Object.values(node).some((v) => v && typeof v === 'object' && containsElement(v));
}

/** Lines (1-based) of the <Button> elements in one source text that have a label and no icon. */
export function iconlessButtons(source) {
  const ast = parse(source, { sourceType: 'module', plugins: ['jsx', 'typescript'] });
  const found = [];
  const walk = (node) => {
    if (!node || typeof node.type !== 'string') return;
    if (node.type === 'JSXElement') {
      const open = node.openingElement;
      const attrs = open.attributes;
      const tag = open.name.type === 'JSXIdentifier' ? open.name.name : '';
      const spread = attrs.some((a) => a.type === 'JSXSpreadAttribute');
      const hasIcon = attrs.some((a) => a.type === 'JSXAttribute' && a.name.name === 'icon');
      // <Button> takes an icon prop; a plain <button> has its icon as a child element.
      if (tag === 'Button' && !spread && !hasIcon && hasLabel(node.children))
        found.push(open.loc.start.line);
      if (tag === 'button' && !spread && hasLabel(node.children) && !containsElement(node.children))
        found.push(open.loc.start.line);
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) for (const v of value) walk(v);
      else if (value && typeof value === 'object') walk(value);
    }
  };
  walk(ast.program);
  return found;
}

if (isEntryPoint(import.meta.url)) {
  const list = process.argv.includes('--list');
  const counts = {};
  for (const f of [...files('packages'), ...files('apps')].sort()) {
    const lines = iconlessButtons(readFileSync(f, 'utf8'));
    if (lines.length) counts[f] = lines.length;
    if (list) for (const l of lines) console.log(`${f}:${l}`);
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (process.argv.includes('--update')) {
    writeFileSync(BASELINE, `${JSON.stringify(counts, null, 2)}\n`);
    console.log(
      `baseline updated: ${total} icon-less buttons in ${Object.keys(counts).length} files`,
    );
    process.exit(0);
  }
  let base = {};
  try {
    base = JSON.parse(readFileSync(BASELINE, 'utf8'));
  } catch {
    // no baseline yet: every icon-less button is new
  }
  const worse = Object.entries(counts).filter(([f, n]) => n > (base[f] ?? 0));
  if (worse.length) {
    for (const [f, n] of worse)
      console.error(`${f}: ${n} icon-less <Button> (allowed ${base[f] ?? 0}). Add an icon prop.`);
    console.error(
      'Every button carries an icon. Run node scripts/check-button-icons.mjs --list to see where.',
    );
    process.exit(1);
  }
  console.log(`ok: icon on every <Button> (${total} older ones listed in the baseline)`);
}
