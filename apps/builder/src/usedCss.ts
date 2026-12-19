/**
 * usedCss.ts: the CSS rules a page really uses, read from the stylesheets of the running builder.
 *
 * Where it lives: apps/builder/src, called by export.ts when a page is downloaded or previewed.
 * Problem: components from the packages are styled with Tailwind classes, and the exported file had
 * only the token stylesheet, so those components came out unstyled.
 * What it does: parses the exported HTML, walks document.styleSheets (the same rules the canvas is
 * drawn with), and keeps every rule whose selector matches an element of the page, plus the
 * keyframes those rules use and the layer and @property rules Tailwind needs. Rules of the builder's
 * own chrome (.ab-*) and the token rules (export.ts writes those itself) are left out.
 * Gotcha: it needs a real DOM, so it returns '' in a test without document. A selector the
 * browser cannot parse is kept (a larger file is better than a missing rule).
 */

/** A selector without its state and element parts (hover, ::before, :is(...)), so it can match statically. */
export function staticSelector(sel: string): string {
  let out = sel;
  let prev = '';
  // Innermost functional pseudo-classes first, so nested :is(:where(...)) peel off completely.
  while (out !== prev) {
    prev = out;
    out = out.replace(/(?<!\\):{1,2}[\w-]+\([^()]*\)/g, '');
  }
  out = out.replace(/(?<!\\):{1,2}[\w-]+/g, '').trim();
  out = out.replace(/[\s>+~]+$/, '');
  if (!out) return '*';
  return /^[>+~]/.test(out) ? `*${out}` : out;
}

/** Selectors of the builder's own chrome, or token rules the export writes by itself. */
const SKIPPED = /\.ab-|#root|^kbd\b|\.spin\b|^:root(\[data-[a-z]+="[a-z]+"\])?$|^\[data-skin=/;

function matcher(doc: Document) {
  const cache = new Map<string, boolean>();
  return (selectorText: string): boolean => {
    const parts = selectorText.split(/,(?![^(]*\))/).map((s) => s.trim());
    return parts.some((part) => {
      if (SKIPPED.test(part)) return false;
      const hit = cache.get(part);
      if (hit !== undefined) return hit;
      let ok: boolean;
      try {
        ok = !!doc.querySelector(staticSelector(part));
      } catch {
        ok = true;
      }
      cache.set(part, ok);
      return ok;
    });
  };
}

const header = (rule: CSSRule) => rule.cssText.slice(0, rule.cssText.indexOf('{')).trim();

/** The used rules of every readable stylesheet of this document, as one CSS string. */
export function usedCss(html: string): string {
  if (typeof document === 'undefined' || typeof DOMParser === 'undefined') return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const uses = matcher(doc);
  const keyframes: CSSKeyframesRule[] = [];
  const statements: string[] = [];

  const visit = (rules: CSSRuleList, sink: string[]) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule) {
        if (uses(rule.selectorText)) sink.push(rule.cssText);
      } else if (rule instanceof CSSKeyframesRule) {
        keyframes.push(rule);
      } else if (rule.cssText.startsWith('@property')) {
        statements.push(rule.cssText);
      } else if (rule.cssText.startsWith('@layer') && !('cssRules' in rule)) {
        statements.unshift(rule.cssText);
      } else if ('cssRules' in rule && !(rule instanceof CSSFontFaceRule)) {
        const inner: string[] = [];
        visit((rule as CSSGroupingRule).cssRules, inner);
        if (inner.length) sink.push(`${header(rule)}{${inner.join('')}}`);
      }
    }
  };

  const body: string[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      visit(sheet.cssRules, body);
    } catch {
      // A cross-origin sheet cannot be read; its rules are simply not embedded.
    }
  }
  const text = body.join('');
  const anims = keyframes.filter((k) => text.includes(k.name)).map((k) => k.cssText);
  return [...new Set(statements), ...body, ...anims].join('\n');
}
