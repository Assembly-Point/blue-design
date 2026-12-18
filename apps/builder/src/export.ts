/**
 * export.ts: turns the page you built into a file you can keep or share.
 *
 * Where it lives: apps/builder/src, called from the Toolbar (download buttons) and App.tsx (the
 * Ctrl+E shortcut). preview.ts reuses exportHtml for the live preview.
 * Problem: the same page must come out as a standalone HTML file that needs no builder, and as
 * JSON that the builder can open again later without losing anything.
 * What it does: exportHtml() writes a full HTML document with the Blue Design token stylesheet (tokens.ts)
 * and each node rendered by its toHtml. exportJson() and importJson() round-trip the project
 * through model.ts. download() saves a string as a file in the browser.
 * Gotcha: the HTML output is the source of truth for what visitors see, so any change to an
 * element's toHtml changes every exported page. Test the output, not only the canvas.
 */
import { type BNode, type Project, parseProject } from './model';
import { esc, getComponent, resolveProps } from './registry';
import { ELEMENT_CSS, tokenStylesheet } from './tokens';

export function nodeToHtml(n: BNode): string {
  if (n.hidden) return '';
  const def = getComponent(n.type);
  if (!def) return `<!-- unknown component: ${esc(n.type)} -->`;
  const inner = n.children.map(nodeToHtml).join('');
  const html = def.toHtml(resolveProps(def, n.props), inner);
  if (!n.pos) return html;
  const size = `${n.size?.w ? `;width:${Math.round(n.size.w)}px` : ''}${n.size?.h ? `;height:${Math.round(n.size.h)}px` : ''}`;
  const sized = n.size?.w || n.size?.h ? ' data-sized' : '';
  return `<div class="ap-abs"${sized} style="left:${Math.round(n.pos.x)}px;top:${Math.round(n.pos.y)}px${size}">${html}</div>`;
}

const hasFreeNodes = (p: Project) => p.root.some((n) => n.pos);

/** A complete standalone page: inline CSS from the tokens, semantic markup, no scripts. */
export function exportHtml(p: Project): string {
  const body = p.root.map(nodeToHtml).join('\n');
  const tag = body.includes('<main') ? 'div' : 'main';
  const minHeight = hasFreeNodes(p) ? 'min-height:720px' : '';
  return `<!doctype html>
<html lang="en" data-theme="${p.theme}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.name)}</title>
<meta name="description" content="${esc(p.name)}, built with the Blue Design builder.">
<meta property="og:title" content="${esc(p.name)}">
<meta property="og:type" content="website">
<style>
${tokenStylesheet(p.skin)}
body{margin:0}
${ELEMENT_CSS.trim()}
</style>
</head>
<body>
<${tag} class="ap-page"${minHeight ? ` style="${minHeight}"` : ''}>
${body}
</${tag}>
</body>
</html>
`;
}

export const exportJson = (p: Project): string => JSON.stringify(p, null, 2);

export const importJson = parseProject;

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'page';

export function download(name: string, content: string, mime: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const downloadHtml = (p: Project) =>
  download(`${slug(p.name)}.html`, exportHtml(p), 'text/html');
export const downloadJson = (p: Project) =>
  download(`${slug(p.name)}.json`, exportJson(p), 'application/json');
