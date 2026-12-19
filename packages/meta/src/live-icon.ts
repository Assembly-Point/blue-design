/**
 * live-icon.ts: changes the tab icon while the app runs: a holiday look, a theme colour, or an unread badge.
 *
 * Where it lives: packages/meta, next to icons.ts (the static files) and seasons.ts (the calendar).
 * Ported from Chess (src/ui/brandIcon.ts syncFavicon), where the knight follows the theme colour and
 * wears a holiday look, and the home-screen icon is pointed at the matching PNG.
 *
 * What it gives you: setFavicon(svg) swaps the SVG tab icon, withBadge(svg, count) draws a count or a
 * dot in the corner, and syncSeasonalIcon(options) keeps the icon right for the day, re-checking just
 * after local midnight so a tab left open overnight still changes.
 *
 * Worth knowing: only the SVG icon changes. favicon.ico and the PNGs stay as the fallback for browsers
 * without SVG icons (older Safari), which is why the static files are still written by `npm run icons`.
 * iOS reads apple-touch-icon only when a person adds the page to the home screen, so swapping it
 * matters at that moment and costs nothing otherwise.
 */
import { currentSeason, msUntilTomorrow, type Season } from './seasons.js';

/** The SVG as a data URL. encodeURIComponent keeps "#" in colours from ending the URL early. */
export function svgDataUrl(svg: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** Finds the SVG icon link, or adds one, so an app whose head has none still gets the live icon. */
function svgIconLink(doc: Document): HTMLLinkElement {
  const existing = doc.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]');
  if (existing) return existing;
  const link = doc.createElement('link');
  link.rel = 'icon';
  link.type = 'image/svg+xml';
  link.setAttribute('sizes', 'any');
  doc.head.append(link);
  return link;
}

/** Points the SVG tab icon at this drawing. */
export function setFavicon(svg: string, doc: Document = document): void {
  svgIconLink(doc).href = svgDataUrl(svg);
}

/** Points the iOS home-screen icon at another PNG (for example a holiday one). */
export function setTouchIcon(url: string, doc: Document = document): void {
  const link = doc.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
  if (link) link.href = url;
}

export interface BadgeOptions {
  /** Badge fill. Red reads as "needs you" in every OS. */
  color?: string;
  /** Text colour inside the badge. */
  textColor?: string;
}

/**
 * Draws a badge on the top-right of an icon. A count above 9 shows "9+", because two digits are
 * unreadable at 16 px; 0 removes the badge, and `true` draws a plain dot (something new, no count).
 * The original drawing is nested as an inner <svg>, so its own viewBox keeps working.
 */
export function withBadge(
  svg: string,
  badge: number | boolean,
  { color = '#e5484d', textColor = '#ffffff' }: BadgeOptions = {},
): string {
  if (badge === false || badge === 0) return svg;
  const inner = svg.replace(/^<\?xml[^>]*>\s*/, '').trim();
  const dot =
    badge === true
      ? `<circle cx="25" cy="7" r="6" fill="${color}" stroke="#ffffff" stroke-width="1.5"/>`
      : `<circle cx="23" cy="9" r="9" fill="${color}" stroke="#ffffff" stroke-width="1.5"/>` +
        `<text x="23" y="13" font-family="system-ui, sans-serif" font-size="${
          badge > 9 ? 9 : 12
        }" font-weight="700" text-anchor="middle" fill="${textColor}">${
          badge > 9 ? '9+' : Math.max(1, Math.floor(badge))
        }</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${inner.replace(
    /^<svg /,
    () => '<svg width="32" height="32" ',
  )}${dot}</svg>`;
}

export interface SeasonalIconOptions {
  /** The SVG for a season, or for the everyday look when `season` is null. */
  draw: (season: Season | null) => string;
  /** The home-screen PNG for a season; leave out to keep the static one. */
  touchIcon?: (season: Season | null) => string;
  /** Called when the season changes, so the app can swap logos already on the page. */
  onChange?: (season: Season | null) => void;
  /** For tests: the clock and the URL search string. */
  now?: () => Date;
  search?: () => string;
  doc?: Document;
}

/**
 * Keeps the tab icon on today's look and re-checks just after each local midnight.
 * Returns a stop function that cancels the timer (call it when the app unmounts).
 */
export function syncSeasonalIcon(options: SeasonalIconOptions): () => void {
  const now = options.now ?? (() => new Date());
  const search = options.search ?? (() => (typeof location === 'undefined' ? '' : location.search));
  const doc = options.doc ?? document;
  let shownSeason: string | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const apply = () => {
    const season = currentSeason(now(), search());
    setFavicon(options.draw(season), doc);
    if (options.touchIcon) setTouchIcon(options.touchIcon(season), doc);
    const id = season?.id ?? '';
    if (shownSeason !== undefined && shownSeason !== id) options.onChange?.(season);
    shownSeason = id;
    timer = setTimeout(apply, msUntilTomorrow(now()));
  };
  apply();
  return () => clearTimeout(timer);
}
