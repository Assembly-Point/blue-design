// Fails when a Tailwind class names a colour or radius that no theme defines.
// Tailwind drops an unknown class without a warning, so `text-muted` (the theme name is `text-mute`)
// or `rounded-apds` (removed alias) silently renders with no colour or no radius.
// Run: node scripts/check-theme-classes.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

// fileURLToPath, not URL.pathname: on Windows pathname is /C:/..., which join turns into C:\C:\...
const root = fileURLToPath(new URL('..', import.meta.url));

// Theme names come from the CSS that maps tokens to Tailwind, so a new token needs no edit here.
const THEME_FILES = ['packages/ui/src/theme.css', 'packages/tokens/src/tailwind.css'];
const colours = new Set(['transparent', 'current', 'inherit', 'white', 'black']);
const radii = new Set(['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', 'full']);
for (const f of THEME_FILES) {
  const css = readFileSync(join(root, f), 'utf8');
  for (const m of css.matchAll(/--color-([\w-]+)\s*:/g)) colours.add(m[1]);
  for (const m of css.matchAll(/--radius-([\w-]+)\s*:/g)) radii.add(m[1]);
}
// Tailwind's default palette (red-500, slate-200/50 ...).
const PALETTE =
  /^(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|mauve|olive|mist|taupe)-\d{2,3}$/;

// Utilities whose value is a colour. Sizes and widths share some prefixes (text-sm, border-2),
// so only bare words that are neither a size nor a known keyword are judged.
const COLOUR_PREFIX =
  '(?:text|bg|border(?:-[xytrbl])?|ring|outline|fill|stroke|divide|placeholder|decoration|accent|caret|from|via|to)';
const NOT_COLOUR = new Set([
  ...['xs', 'sm', 'base', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl', '7xl', '8xl', '9xl'],
  ...[
    'left',
    'right',
    'center',
    'justify',
    'start',
    'end',
    'wrap',
    'nowrap',
    'balance',
    'pretty',
    'clip',
    'ellipsis',
  ],
  ...[
    'solid',
    'dashed',
    'dotted',
    'double',
    'hidden',
    'none',
    'collapse',
    'separate',
    'offset',
    'inset',
  ],
  ...[
    'fixed',
    'local',
    'scroll',
    'auto',
    'cover',
    'contain',
    'top',
    'bottom',
    'repeat',
    'no-repeat',
    'repeat-x',
    'repeat-y',
    'round',
    'space',
  ],
  ...[
    'origin',
    'blend',
    'clip-border',
    'clip-padding',
    'clip-content',
    'clip-text',
    'linear',
    'radial',
    'conic',
  ],
  ...['t', 'b', 'l', 'r', 's', 'e'],
  ...[
    'x',
    'y',
    'reverse',
    'opacity',
    'shadow',
    'spacing',
    'underline',
    'overline',
    'line-through',
    'from-font',
    'wavy',
  ],
]);

const classRe = new RegExp(
  `(?<![\\w-])(?:[\\w-]+:)*${COLOUR_PREFIX}-([a-z][a-z-]*?)(?:-\\d{2,3})?(?:/[\\w.]+)?(?![\\w\\[-])`,
  'g',
);
const radiusRe = /(?<![\w-])(?:[\w-]+:)*rounded(?:-[trblse]{1,2})?-([a-z][\w-]*)(?![\w[-])/g;

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (/\.tsx$/.test(name) && !/\.test\.tsx$/.test(name)) yield p;
  }
}

// Look-alike demos copy other libraries' class names on purpose.
const SKIP = /(look|Look)\.tsx$|comparisons?\//;
// Strings that look like classes but are not: token-name maps, icon ids, CSS values.
const ALLOW = new Set([
  'packages/systems/src/kit.tsx|accent-text',
  'packages/systems/src/print/LabelPreview.tsx|border-box',
  'packages/tokens/showcase.tsx|accent-soft',
  'packages/tokens/showcase.tsx|text-muted',
  'apps/builder/src/Palette.tsx|text-cursor-input',
]);
const problems = [];
for (const base of ['packages', 'apps']) {
  for (const file of walk(join(root, base))) {
    // Forward slashes on every OS, so ALLOW keys match on the Windows runners too.
    const rel = relative(root, file).split('\\').join('/');
    if (SKIP.test(rel)) continue;
    const lines = readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, i) => {
      // Only string literals: class names live there, prose and identifiers do not.
      for (const str of line.matchAll(/(['"`])((?:(?!\1).)*)\1/g)) {
        const text = str[2];
        for (const m of text.matchAll(classRe)) {
          const name = m[1];
          const full = m[0].replace(/^(?:[\w-]+:)*/, '');
          const word = full.replace(/\/[\w.]+$/, '').replace(/^[a-z]+(?:-[xytrbl])?-/, '');
          if (NOT_COLOUR.has(word) || NOT_COLOUR.has(name)) continue;
          if (colours.has(word) || PALETTE.test(word)) continue;
          if (/^\d/.test(word) || word.startsWith('gradient-')) continue;
          if (ALLOW.has(`${rel}|${full}`)) continue;
          problems.push(`${rel}:${i + 1}  ${full}  (no colour "${word}" in the theme)`);
        }
        for (const m of text.matchAll(radiusRe)) {
          // rounded-t-2xl: the side prefix is not part of the radius name.
          const name = m[1].replace(/^[trblse]{1,2}-/, '');
          if (!radii.has(m[1]) && !radii.has(name))
            problems.push(`${rel}:${i + 1}  ${m[0]}  (no radius "${m[1]}" in the theme)`);
        }
      }
    });
  }
}

if (problems.length) {
  console.error(
    `check-theme-classes: ${problems.length} class(es) name a colour or radius no theme defines:`,
  );
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log('ok: every theme colour and radius class exists');
