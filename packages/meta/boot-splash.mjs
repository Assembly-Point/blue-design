/**
 * boot-splash.mjs: the splash painted by index.html itself, before a single script has loaded.
 *
 * Context: ported from Chess (index.html #boot). A single-page app shows a blank page until its
 * JavaScript bundle arrives, which on a slow phone connection is seconds of white. This markup sits
 * inside the app's root element, so the browser paints it with the first bytes, and the framework
 * replaces it on its first render (React's createRoot clears the root), with no code to remove it.
 * What it gives you: bootSplashHtml(options) returns the <style> and markup as one string, and
 * bootSplash(options) is a Vite plugin that puts it where index.html has <!--boot-splash-->.
 * After 15 seconds a "still loading" line with a reload link appears, in French or English
 * following the browser language, because by then something is wrong and a person needs a way out.
 * Worth knowing: plain JavaScript (.mjs), because vite.config.ts loads plugins with Node, which does
 * not run the TypeScript sources of the workspace packages. Everything is inline, with no request:
 * the point is to paint before the network delivers anything else. Colours follow light and dark
 * mode through prefers-color-scheme, and the motion stops under prefers-reduced-motion.
 */

/** Escapes text for HTML content and attributes. */
const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

/**
 * @typedef {object} BootSplashOptions
 * @property {string} name App name under the icon.
 * @property {string} icon URL of the icon (the 180 px apple-touch-icon is a good pick: opaque, cached).
 * @property {{ dark: string, light: string }} background Page colour in each mode, the same as the app's.
 * @property {{ dark: string, light: string }} text Name colour in each mode.
 * @property {string} accent Colour of the moving bar.
 * @property {{ fr: string, en: string }} [stillLoading] Line shown after 15 s.
 * @property {{ fr: string, en: string }} [reload] Text of the reload link.
 * @property {number} [slowAfterMs] When the line appears (15 000 ms by default, as in Chess).
 */

/** @param {BootSplashOptions} options */
export function bootSplashHtml(options) {
  const stillLoading = options.stillLoading ?? {
    fr: 'Le chargement est long. Vérifiez votre connexion, ou',
    en: 'Still loading. Check your connection, or',
  };
  const reload = options.reload ?? { fr: 'rechargez la page', en: 'reload' };
  const slowAfterMs = options.slowAfterMs ?? 15000;
  const { background, text, accent } = options;

  const style = [
    `#apds-boot{position:fixed;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;background:${background.dark};color:${text.dark};font:600 20px/1.2 Lexend,system-ui,sans-serif}`,
    `@media (prefers-color-scheme:light){#apds-boot{background:${background.light};color:${text.light}}}`,
    '#apds-boot img{width:96px;height:96px;border-radius:22px;animation:apds-boot-in .5s ease-out both}',
    '#apds-boot i{position:relative;overflow:hidden;width:96px;height:3px;border-radius:2px;background:color-mix(in srgb,currentColor 18%,transparent)}',
    `#apds-boot i::after{content:"";position:absolute;inset:0;width:40%;border-radius:2px;background:${accent};animation:apds-boot-bar 1.1s ease-in-out infinite}`,
    '#apds-boot p{margin:0;max-width:22rem;padding:0 16px;font:400 14px/1.4 system-ui,sans-serif;text-align:center;opacity:.8}',
    '#apds-boot a{color:inherit}',
    '@keyframes apds-boot-in{from{opacity:0;transform:scale(.88)}to{opacity:1;transform:none}}',
    '@keyframes apds-boot-bar{from{transform:translateX(-100%)}to{transform:translateX(250%)}}',
    '@media (prefers-reduced-motion:reduce){#apds-boot img,#apds-boot i::after{animation:none}}',
  ].join('');

  // The late line: read the language from the browser, since no app code has run yet.
  // The timer checks the splash is still there, so an app that started in time shows nothing.
  const lateScript =
    `setTimeout(function(){var b=document.getElementById("apds-boot");if(!b)return;` +
    `var fr=/^fr/i.test(navigator.language||"");var p=document.createElement("p");` +
    `p.textContent=(fr?${JSON.stringify(stillLoading.fr)}:${JSON.stringify(stillLoading.en)})+" ";` +
    `var a=document.createElement("a");a.href="";a.textContent=fr?${JSON.stringify(reload.fr)}:${JSON.stringify(reload.en)};` +
    `p.appendChild(a);p.appendChild(document.createTextNode("."));b.appendChild(p)},${Number(slowAfterMs)})`;

  return (
    `<style>${style}</style>` +
    `<div id="apds-boot" role="status" aria-label="${escapeHtml(options.name)}">` +
    `<img src="${escapeHtml(options.icon)}" alt="" width="96" height="96">` +
    `<span>${escapeHtml(options.name)}</span><i></i></div>` +
    `<script>${lateScript.replace(/</g, '\\u003c')}</script>`
  );
}

/**
 * Vite plugin: replaces <!--boot-splash--> in index.html. Put the marker INSIDE the app's root
 * element (<div id="root"><!--boot-splash--></div>), so the first render replaces it.
 * @param {BootSplashOptions} options
 */
export function bootSplash(options) {
  return {
    name: 'apds-boot-splash',
    transformIndexHtml: {
      order: 'pre',
      handler: (source) => source.replace('<!--boot-splash-->', () => bootSplashHtml(options)),
    },
  };
}
