/**
 * popup.ts: the page a popup sign-in ends on, which hands the result back to the opener
 * The callback runs inside a popup window, so it cannot redirect the page that opened it.
 * popupResultPage returns a small HTML page that posts { source, status } to window.opener, only to this site's origin, then closes itself.
 * The status is one of a fixed set of words, so nothing from the URL is ever placed in the script.
 * Without an opener (the popup was opened some other way) the page just says the sign-in is done and can be closed.
 */

export type SignInStatus = 'ok' | 'denied' | 'failed';
export const SIGNIN_MESSAGE_SOURCE = 'blue-design-signin';

export function popupResultPage(origin: string, status: SignInStatus): string {
  // JSON.stringify keeps the values as JS literals; "<" is escaped so no value can close the script tag.
  const message = JSON.stringify({ source: SIGNIN_MESSAGE_SOURCE, status }).replace(
    /</g,
    '\\u003c',
  );
  const target = JSON.stringify(origin).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Blue Design sign-in</title></head>
<body>
<p>Sign-in complete. You can close this window.</p>
<script>
(function () {
  if (window.opener) window.opener.postMessage(${message}, ${target});
  window.close();
})();
</script>
</body>
</html>`;
}
