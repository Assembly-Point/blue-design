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
import { freeBox, freeCss, splitRoot } from './layout';
import { type BNode, type Project, parseProject } from './model';
import { esc, getComponent, resolveProps } from './registry';
import { ELEMENT_CSS, tokenStylesheet } from './tokens';
import { usedCss } from './usedCss';

export function nodeToHtml(n: BNode): string {
  if (n.hidden) return '';
  const def = getComponent(n.type);
  if (!def) return `<!-- unknown component: ${esc(n.type)} -->`;
  const inner = n.children.map(nodeToHtml).join('');
  const html = def.toHtml(resolveProps(def, n.props), inner);
  if (!n.pos) return html;
  const sized = n.size?.w || n.size?.h ? ' data-sized' : '';
  return `<div class="ap-abs"${sized} style="${freeCss(freeBox(n.pos, n.size, true))}">${html}</div>`;
}

/**
 * The page's blocks as markup. Free blocks sit in one grid layer, so the page is as tall as its
 * lowest free block with no height stored anywhere; a page with both kinds overlays two layers.
 */
export function pageMarkup(root: BNode[]): string {
  const { flow, free } = splitRoot(root);
  const flowHtml = flow.map(nodeToHtml).join('\n');
  if (!free.length) return flowHtml;
  const freeHtml = `<div class="ap-free">${free.map(nodeToHtml).join('\n')}</div>`;
  if (!flow.length) return freeHtml;
  return `<div class="ap-layers"><div class="ap-flow">${flowHtml}</div>${freeHtml}</div>`;
}

/**
 * A complete standalone page: the real design-system tokens, semantic markup, no scripts. With
 * inlineStyles (a browser download or preview) the rules the page uses from the running builder's
 * stylesheets are embedded too, so package components keep their Tailwind styling.
 */
export function exportHtml(p: Project, opts: { inlineStyles?: boolean } = {}): string {
  const body = pageMarkup(p.root);
  const tag = body.includes('<main') ? 'div' : 'main';
  const page = (css: string) => `<!doctype html>
<html lang="en" data-mode="${p.theme}" data-skin="${p.skin}">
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
${ELEMENT_CSS.trim()}${css ? `\n${css}` : ''}
</style>
</head>
<body>
<${tag} class="ap-page">
${body}
</${tag}>
</body>
</html>
`;
  return page(opts.inlineStyles ? usedCss(page('')) : '');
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
  download(`${slug(p.name)}.html`, exportHtml(p, { inlineStyles: true }), 'text/html');
export const downloadJson = (p: Project) =>
  download(`${slug(p.name)}.json`, exportJson(p), 'application/json');
