/**
 * firstPaint.ts: a tiny script that applies the saved theme before the page is first drawn.
 *
 * Context: @blue-design/tokens stores the user's skin, mode (light or dark) and text scale in the browser.
 * If the app waited for JavaScript to apply them, people would see a flash of the wrong theme on
 * every visit. So the page head runs this script first, and the theme is on <html> before any CSS.
 * What it implements: FIRST_PAINT_SCRIPT (the script text, built from the same keys and lists as
 * theme.ts so they cannot drift apart) and FIRST_PAINT_HTML (the same as a ready <script> tag for
 * the Vite index.html or a server head). It also reads the older theme key so returning users keep
 * their choice.
 * Gotcha: the script is a string, so it cannot import anything. It must stay self-contained, and any
 * change to theme.ts must still produce valid script text.
 */
import { LEGACY_THEME_KEY, SCALES, SKINS, THEME_KEY } from './theme';

/**
 * Inline script for <head>, runs before first paint so the saved skin, mode and scale are on <html>
 * before CSS applies. Self-contained: it must not reference anything outside its own text.
 */
export const FIRST_PAINT_SCRIPT = `(function(){try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(
  THEME_KEY,
)})||"null");if(!s){var o=JSON.parse(localStorage.getItem(${JSON.stringify(
  LEGACY_THEME_KEY,
)})||"null");s=o&&o.state&&o.state.theme?{mode:o.state.theme}:{}}var e=document.documentElement;var k=${JSON.stringify(SKINS)};var c=${JSON.stringify(
  SCALES,
)};e.setAttribute("data-skin",k.indexOf(s.skin)>-1?s.skin:"default");if(s.mode==="light"||s.mode==="dark")e.setAttribute("data-mode",s.mode);e.setAttribute("data-scale",String(c.indexOf(s.scale)>-1?s.scale:100))}catch(_){document.documentElement.setAttribute("data-skin","default")}})();`;

/** Ready-to-use HTML: `<script>...</script>` for a Vite index.html transform or SSR head. */
export const FIRST_PAINT_HTML = `<script>${FIRST_PAINT_SCRIPT}</script>`;
