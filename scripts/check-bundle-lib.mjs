/**
 * check-bundle-lib.mjs: the pure parts of check-bundle.mjs, so they can be tested without a build.
 */

/** The script and stylesheet URLs an HTML page loads before anything else. */
export function firstLoadAssets(html) {
  const js = [];
  const css = [];
  for (const tag of html.match(/<(script|link)\b[^>]*>/g) ?? []) {
    const src = /\bsrc="([^"]+\.js)"/.exec(tag)?.[1];
    if (tag.startsWith('<script') && src && /type="module"/.test(tag)) js.push(src);
    const href = /\bhref="([^"]+)"/.exec(tag)?.[1];
    if (!href || !tag.startsWith('<link')) continue;
    if (/rel="modulepreload"/.test(tag)) js.push(href);
    else if (/rel="stylesheet"/.test(tag) && href.endsWith('.css')) css.push(href);
  }
  // Only files we serve: external URLs are not part of our bundle.
  const local = (u) => u.startsWith('/') && !u.startsWith('//');
  return { js: js.filter(local), css: css.filter(local) };
}

/** Keys whose measured size is above the limit. A missing limit fails, so new metrics get one. */
export function overBudget(measured, limits) {
  return Object.keys(measured).filter((k) => !(measured[k] <= (limits[k] ?? -1)));
}
