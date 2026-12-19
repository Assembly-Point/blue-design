/**
 * boot-splash.mjs: the splash painted by index.html itself, before a single script has loaded.
 *
 * Context: ported from Chess (index.html #boot), then enriched with the detailed loading steps of
 * the Folding card studio loading screen (the steps only, not its pop-up card artwork: the splash
 * keeps the app's own icon). A single-page app shows a blank page until its JavaScript bundle
 * arrives, which on a slow phone connection is seconds of white. This markup sits inside the app's root element, so
 * the browser paints it with the first bytes, and the framework replaces it on its first render
 * (React's createRoot clears the root), with no code to remove it.
 *
 * What it gives you:
 * - the app icon and name, painted from the first bytes, pure CSS;
 * - a status line and a step list (spinner while running, check when done, cross on failure) fed by
 *   what the browser really knows: when the page arrived, how many KB of code were fetched, when
 *   the app started;
 * - after 15 seconds a "still loading" line with a reload link;
 * - a failure screen if a script cannot be fetched or throws before the app mounts: the error in
 *   text, a Reload button and a Copy error button, so a phone user can report it;
 * - French or English following the browser language, light or dark following the saved app mode
 *   (data-mode on <html>, set by firstPaint) and otherwise the system.
 * bootSplashHtml(options) returns the <style>, markup and script as one string, and
 * bootSplash(options) is a Vite plugin that puts it where index.html has <!--boot-splash-->.
 *
 * Worth knowing: plain JavaScript (.mjs), because vite.config.ts loads plugins with Node, which does
 * not run the TypeScript sources of the workspace packages. Everything is inline, with no request:
 * the point is to paint before the network delivers anything else. The motion stops under
 * prefers-reduced-motion.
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
 * @property {string | { dark: string, light: string }} accent Colour of the step icons and the Reload button.
 * @property {{ fr: string, en: string }} [stillLoading] Line shown after 15 s.
 * @property {{ fr: string, en: string }} [reload] Text of the reload link.
 * @property {number} [slowAfterMs] When the line appears (15 000 ms by default, as in Chess).
 */

/**
 * All visible words of the splash, in both languages. Non-breaking spaces (\u00a0) sit before
 * French colons, as Québec typography asks.
 * @param {BootSplashOptions} options
 */
function buildWords(options) {
  const name = options.name;
  const stillLoading = options.stillLoading ?? {
    fr: 'Le chargement est long. Vérifiez votre connexion, ou',
    en: 'Still loading. Check your connection, or',
  };
  const reloadLink = options.reload ?? { fr: 'rechargez la page', en: 'reload' };
  return {
    fr: {
      page: 'Page reçue',
      download: 'Téléchargement de l’application',
      start: 'Démarrage de l’application',
      running: 'en cours',
      failed: 'échec',
      stillLoading: stillLoading.fr,
      reloadLink: reloadLink.fr,
      reload: 'Recharger',
      copyError: 'Copier l’erreur',
      copied: 'Copié',
      copyFailed: 'Échec de la copie',
      couldNotLoad: `${name} n’a pas pu charger`,
      fileFailed: 'Un fichier n’a pas pu être chargé\u00a0:',
      couldNotStart: `${name} n’a pas pu démarrer`,
    },
    en: {
      page: 'Page received',
      download: 'Downloading the app',
      start: 'Starting the app',
      running: 'running',
      failed: 'failed',
      stillLoading: stillLoading.en,
      reloadLink: reloadLink.en,
      reload: 'Reload',
      copyError: 'Copy error',
      copied: 'Copied',
      copyFailed: 'Copy failed',
      couldNotLoad: `${name} could not load`,
      fileFailed: 'A file failed to load:',
      couldNotStart: `${name} could not start`,
    },
  };
}

/**
 * The colour variables of one mode. Every other rule reads these, so light and dark only differ here.
 * Muted text, lines and the log panel are mixes of the text colour, so they follow it automatically.
 */
function palette(background, text, accent) {
  return [
    `--b-bg:${background}`,
    `--b-fg:${text}`,
    `--b-accent:${accent}`,
    '--b-muted:color-mix(in srgb,var(--b-fg) 68%,transparent)',
    '--b-line:color-mix(in srgb,var(--b-fg) 20%,transparent)',
    '--b-panel:color-mix(in srgb,var(--b-fg) 6%,transparent)',
  ].join(';');
}

/**
 * The stylesheet. Written one rule per entry so each can be read; whitespace inside a rule is kept
 * minimal because this string is inlined in every page.
 * @param {BootSplashOptions} options
 */
function buildStyle(options) {
  const { background, text } = options;
  const accent =
    typeof options.accent === 'string'
      ? { dark: options.accent, light: options.accent }
      : options.accent;
  const dark = palette(background.dark, text.dark, accent.dark);
  const light = palette(background.light, text.light, accent.light);

  return [
    // Colours: dark by default; light when the app saved light mode, or when the app saved nothing
    // and the system prefers light.
    `#apds-boot{${dark}}`,
    `@media (prefers-color-scheme:light){html:not([data-mode=dark]) #apds-boot{${light}}}`,
    `html[data-mode=light] #apds-boot{${light}}`,

    // Layout: everything centred; scrolls if a failure message is taller than a landscape phone.
    '#apds-boot{position:fixed;inset:0;z-index:2147483000;display:grid;align-content:center;justify-items:center;gap:14px;overflow:auto;padding:24px 16px;background:var(--b-bg);color:var(--b-fg);font:400 14px/1.4 Lexend,system-ui,sans-serif}',
    '#apds-boot .apds-icon{width:96px;height:96px;border-radius:22px;animation:apds-boot-in .5s ease-out both}',
    '#apds-boot .apds-name{font:600 24px/1.2 Lexend,system-ui,sans-serif}',
    '#apds-boot .apds-status{margin:0;color:var(--b-muted);text-align:center}',
    '#apds-boot.apds-failed .apds-status{color:var(--b-fg);font-weight:600}',
    '#apds-boot p{margin:0;max-width:22rem;padding:0 16px;font:400 14px/1.4 system-ui,sans-serif;text-align:center;opacity:.8}',
    '#apds-boot a{color:inherit}',

    // Step list: one row per phase; the icon is drawn by ::before so rows need no extra markup.
    '#apds-boot .apds-log{box-sizing:border-box;width:min(420px,100%);max-height:28vh;overflow:auto;margin:0;padding:6px 10px;border:1px solid var(--b-line);border-radius:8px;background:var(--b-panel);font:12px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace;list-style:none}',
    '#apds-boot .apds-log:empty{display:none}',
    '#apds-boot.apds-failed .apds-log{display:none}',
    '#apds-boot .apds-log li{display:flex;justify-content:space-between;gap:8px}',
    '#apds-boot .apds-log li>span:first-child{flex:1}',
    '#apds-boot .apds-log li.done{color:var(--b-muted)}',
    '#apds-boot .apds-log li.failed{color:#ff5a5f}',
    '#apds-boot .apds-time{white-space:nowrap}',
    // Running: a spinner ring. Done: an accent check. Failed: a red cross. The check and cross are
    // masks filled with a colour, so the accent follows the mode.
    '#apds-boot .apds-log li::before{content:"";flex:none;width:14px;height:14px;margin-top:2px;box-sizing:border-box;border-radius:50%;border:2px solid var(--b-line);border-top-color:var(--b-accent);animation:apds-boot-spin .9s linear infinite}',
    '#apds-boot .apds-log li.done::before,#apds-boot .apds-log li.failed::before{border:0;border-radius:0;animation:none;-webkit-mask:var(--apds-mark) center/14px 14px no-repeat;mask:var(--apds-mark) center/14px 14px no-repeat}',
    "#apds-boot .apds-log li.done::before{background:var(--b-accent);--apds-mark:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 12.5l5 5L20 6.5'/%3E%3C/svg%3E\")}",
    "#apds-boot .apds-log li.failed::before{background:#ff5a5f;--apds-mark:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 6l12 12M18 6L6 18'/%3E%3C/svg%3E\")}",

    // Failure screen: the error as text, then two buttons, each an icon plus a label.
    '#apds-boot .apds-details{box-sizing:border-box;max-width:100%;max-height:32vh;overflow:auto;margin:0;padding:6px 10px;border:1px solid var(--b-line);border-radius:8px;background:var(--b-panel);color:var(--b-muted);font:11px/1.35 ui-monospace,SFMono-Regular,Consolas,monospace;text-align:left;white-space:pre-wrap;word-break:break-word}',
    '#apds-boot .apds-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}',
    '#apds-boot .apds-actions button{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 16px;border:1px solid var(--b-accent);border-radius:8px;background:var(--b-accent);color:var(--b-bg);font:inherit;font-weight:600;cursor:pointer}',
    '#apds-boot .apds-actions button.apds-quiet{background:transparent;border-color:var(--b-line);color:var(--b-fg)}',
    '#apds-boot .apds-actions svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',

    // Keyframes.
    '@keyframes apds-boot-spin{to{transform:rotate(360deg)}}',
    '@keyframes apds-boot-in{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}',
    '#apds-boot .apds-name,#apds-boot .apds-status{animation:apds-boot-in .5s ease-out both}',

    // Reduced motion: nothing moves; the spinner ring just sits there.
    '@media (prefers-reduced-motion:reduce){#apds-boot .apds-icon,#apds-boot .apds-name,#apds-boot .apds-status,#apds-boot .apds-log li::before{animation:none}}',
  ].join('');
}

/**
 * The script that runs while the page is still parsing. It is a real function so it can be read and
 * tested; bootSplashHtml embeds its source text, so it must stay self-contained (it cannot use
 * anything outside its own body) and in plain ES5 for old phones.
 *
 * @param {{ words: Record<string, Record<string, string>>, slowAfterMs: number }} config
 */
function runBootSplash(config) {
  var root = document.getElementById('apds-boot');
  if (!root) return;
  var words = /^fr/i.test(navigator.language || '') ? config.words.fr : config.words.en;
  var statusLine = root.querySelector('.apds-status');
  var logList = root.querySelector('.apds-log');
  var currentRow = null;

  // The app mounting replaces the root's content, which detaches this element: from then on the
  // splash is gone and nothing here may touch the page.
  function stillShowing() {
    return root.isConnected !== false && document.getElementById('apds-boot') === root;
  }

  // After a failure the screen belongs to the error: late events (DOMContentLoaded fires even when
  // the app module failed to load) must not start new steps over it.
  function hasFailed() {
    return root.className.indexOf('apds-failed') !== -1;
  }

  function formatMs(milliseconds) {
    return `${milliseconds} ms`;
  }

  function formatBytes(bytes) {
    return bytes >= 1048576
      ? `${(bytes / 1048576).toFixed(1)} MB`
      : `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  // Encoded size of every script the page fetched so far, from the Resource Timing entries.
  function downloadedBytes() {
    if (!window.performance || !performance.getEntriesByType) return 0;
    var total = 0;
    var index = 0;
    var entries = performance.getEntriesByType('resource');
    for (index = 0; index < entries.length; index++) {
      if (/\.m?js(\?|$)/.test(entries[index].name)) {
        total += entries[index].encodedBodySize || entries[index].transferSize || 0;
      }
    }
    return total;
  }

  function addRow(text, detail, isDone) {
    var item = document.createElement('li');
    if (isDone) item.className = 'done';
    var label = document.createElement('span');
    label.textContent = text;
    var detailLabel = document.createElement('span');
    detailLabel.className = 'apds-time';
    detailLabel.textContent = detail;
    item.appendChild(label);
    item.appendChild(detailLabel);
    logList.appendChild(item);
    return { item: item, detail: detailLabel, startedAt: performance.now() };
  }

  // Marks the running step as finished and shows how long it took (or the given detail).
  function finishRow(detail) {
    if (!currentRow) return;
    currentRow.item.className = 'done';
    currentRow.detail.textContent =
      detail || formatMs(Math.round(performance.now() - currentRow.startedAt));
    currentRow = null;
  }

  function beginStep(text) {
    finishRow();
    statusLine.textContent = `${text}…`;
    currentRow = addRow(text, words.running, false);
  }

  // ---- Steps ---------------------------------------------------------------------------------
  // The page itself is already here (this script is part of it); then the app code downloads; then
  // the app starts. The next render of the app replaces the splash, so the last step never "ends".
  logList.appendChild(addRow(words.page, formatMs(Math.round(performance.now())), true).item);
  beginStep(words.download);

  // While downloading, show the KB received so far.
  var sizeTimer = setInterval(() => {
    if (!stillShowing()) {
      clearInterval(sizeTimer);
      return;
    }
    var bytes = downloadedBytes();
    if (currentRow && bytes && currentRow.item.firstChild.textContent === words.download) {
      currentRow.detail.textContent = formatBytes(bytes);
    }
  }, 300);

  // DOMContentLoaded fires once the deferred module scripts have run: the download is over.
  document.addEventListener('DOMContentLoaded', () => {
    if (!stillShowing() || hasFailed()) return;
    var bytes = downloadedBytes();
    finishRow(bytes ? formatBytes(bytes) : '');
    beginStep(words.start);
  });

  // ---- Slow start ----------------------------------------------------------------------------
  setTimeout(() => {
    if (!stillShowing() || hasFailed()) return;
    var line = document.createElement('p');
    line.textContent = `${words.stillLoading} `;
    var link = document.createElement('a');
    link.href = '';
    link.textContent = words.reloadLink;
    line.appendChild(link);
    line.appendChild(document.createTextNode('.'));
    root.appendChild(line);
  }, config.slowAfterMs);

  // ---- Failure screen ------------------------------------------------------------------------
  function makeButton(className, iconPath, label, onClick) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${iconPath}"/></svg>`;
    var text = document.createElement('span');
    text.textContent = label;
    button.appendChild(text);
    button.addEventListener('click', onClick);
    return { button: button, text: text };
  }

  // Async clipboard API, with a hidden textarea as the fallback for plain http and old browsers.
  function copyText(value) {
    if (navigator.clipboard?.writeText) {
      return navigator.clipboard.writeText(value);
    }
    return new Promise((resolve, reject) => {
      var area = document.createElement('textarea');
      area.value = value;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var copied = document.execCommand('copy');
      area.remove();
      if (copied) resolve();
      else reject(new Error('copy failed'));
    });
  }

  // Shows the first error only: later ones are usually fallout from it.
  function showError(title, details) {
    if (!stillShowing() || hasFailed()) return;
    root.className += ' apds-failed';
    root.setAttribute('role', 'alert');
    if (currentRow) {
      currentRow.item.className = 'failed';
      currentRow.detail.textContent = words.failed;
      currentRow = null;
    }
    statusLine.textContent = title;
    var late = root.querySelector('p');
    if (late) root.removeChild(late);

    var detailsBox = document.createElement('pre');
    detailsBox.className = 'apds-details';
    detailsBox.textContent = details;
    root.appendChild(detailsBox);

    var actions = document.createElement('div');
    actions.className = 'apds-actions';
    var reloadButton = makeButton('', 'M21 12a9 9 0 1 1-3-6.7M21 4v5h-5', words.reload, () => {
      window.location.reload();
    });
    var copyButton = makeButton(
      'apds-quiet',
      'M9 9h11v11H9zM5 15H4V4h11v1',
      words.copyError,
      () => {
        copyText(`${title}\n${details}`).then(
          () => {
            copyButton.text.textContent = words.copied;
          },
          () => {
            copyButton.text.textContent = words.copyFailed;
          },
        );
      },
    );
    actions.appendChild(reloadButton.button);
    actions.appendChild(copyButton.button);
    root.appendChild(actions);
  }

  // Capture phase, because a failed <script> or <link> does not bubble. Images and fonts are left
  // alone: a missing favicon must not stop the app.
  window.addEventListener(
    'error',
    (event) => {
      var target = event.target;
      if (target && target !== window && target.tagName) {
        const tag = target.tagName;
        if (tag === 'SCRIPT' || (tag === 'LINK' && /stylesheet|modulepreload/.test(target.rel))) {
          showError(words.couldNotLoad, `${words.fileFailed} ${target.src || target.href}`);
        }
        return;
      }
      const stack = event.error?.stack ? `\n${event.error.stack}` : '';
      showError(words.couldNotStart, (event.message || '') + stack);
    },
    true,
  );
  window.addEventListener('unhandledrejection', (event) => {
    var reason = event.reason;
    showError(
      words.couldNotStart,
      reason?.stack ? reason.stack : String(reason?.message ? reason.message : reason),
    );
  });
}

/** @param {BootSplashOptions} options */
export function bootSplashHtml(options) {
  const words = buildWords(options);
  const slowAfterMs = Number(options.slowAfterMs ?? 15000);
  const config = { words, slowAfterMs };

  // The inline script is the function's own source, called with the words. "</" is escaped so
  // nothing in it can close the <script> tag early.
  const script = `(${runBootSplash.toString()})(${JSON.stringify(config)})`.replace(
    /<\//g,
    () => '<\\/',
  );

  return (
    `<style>${buildStyle(options)}</style>` +
    `<div id="apds-boot" role="status" aria-live="polite" aria-label="${escapeHtml(options.name)}">` +
    `<img class="apds-icon" src="${escapeHtml(options.icon)}" alt="" width="96" height="96">` +
    `<span class="apds-name">${escapeHtml(options.name)}</span>` +
    '<small class="apds-status"></small>' +
    '<ol class="apds-log"></ol></div>' +
    `<script>${script}</script>`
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
      // After Vite's own HTML pass ('post'), so it does not rewrite the icon URL (in dev it turned
      // /design/x.png into /design/design/x.png) or run the inline style through its CSS pipeline.
      order: 'post',
      handler: (source) => source.replace('<!--boot-splash-->', () => bootSplashHtml(options)),
    },
  };
}
