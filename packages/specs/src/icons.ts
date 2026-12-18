/**
 * icons.ts: inline SVG icons for exported pages, so a page needs no icon font.
 *
 * Where it lives: @blue-design/specs, used by the Button and Icon specs.
 * Gotcha: the icon names are the only valid values for an icon prop, so add a path to ICONS
 * before adding a name to a schema.
 */
export const ICONS: Record<string, string> = {
  none: '',
  check: '<path d="M20 6 9 17l-5-5"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  heart:
    '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  settings:
    '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
};
export const ICON_NAMES = Object.keys(ICONS);

export const svgIcon = (name: string, size = 18): string =>
  `<svg class="ap-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] ?? ''}</svg>`;

export const PLACEHOLDER = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180"><rect width="320" height="180" fill="#8b949e" fill-opacity=".25"/><path d="m110 120 40-45 30 32 18-18 32 31z" fill="#8b949e" fill-opacity=".6"/><circle cx="125" cy="62" r="12" fill="#8b949e" fill-opacity=".6"/></svg>',
)}`;
