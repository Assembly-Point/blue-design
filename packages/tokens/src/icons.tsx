/**
 * icons.tsx: the small set of inline icons the theme controls need, drawn as SVG.
 *
 * Context: the theme picker and the tokens showcase need a few icons (sun, moon, auto, palette,
 * ruler, text size, check, filter). They are drawn here instead of pulled from an icon library, so
 * @blue-design/tokens stays small and has no dependency to update.
 * What it implements: one shared SVG frame (a 24 by 24 outline style, sized 16 px, colour from
 * currentColor so it follows the text colour), and one export per icon (SunIcon, MoonIcon, ...).
 * Gotcha: the icons are decorative and hidden from assistive tech, so the button that holds one must
 * carry the visible or aria label.
 */
import type { ReactNode } from 'react';

const base = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
} as const;

// biome-ignore lint/a11y/noSvgWithoutTitle: decorative, aria-hidden; the button carries the label
const icon = (path: ReactNode) => () => <svg {...base}>{path}</svg>;

export const SunIcon = icon(
  <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </>,
);
export const MoonIcon = icon(<path d="M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10z" />);
export const AutoIcon = icon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 3v18" />
  </>,
);
export const PaletteIcon = icon(
  <>
    <path d="M12 3a9 9 0 1 0 0 18c1.7 0 2-1 1.5-2-.6-1.2.2-2.5 1.6-2.5H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3z" />
    <circle cx="7.5" cy="11" r="1" />
    <circle cx="11" cy="7.5" r="1" />
    <circle cx="15.5" cy="8.5" r="1" />
  </>,
);
export const RadioOffIcon = icon(<circle cx="12" cy="12" r="9" />);
export const RadioOnIcon = icon(
  <>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="4" fill="currentColor" />
  </>,
);
export const ResetIcon = icon(<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" />);
export const CheckIcon = icon(<path d="M5 12l5 5L20 7" />);
export const TextSizeIcon = icon(<path d="M4 20l5-14 5 14M6 15h6M16 20l3-8 3 8M17 18h4" />);
export const RulerIcon = icon(<path d="M3 17L17 3l4 4L7 21zM8 12l2 2M11 9l2 2M14 6l2 2" />);
export const MotionIcon = icon(<path d="M3 12h4l2-6 4 12 2-6h6" />);
export const StrengthIcon = icon(
  <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />,
);
export const DensityIcon = icon(<path d="M4 6h16M4 12h16M4 18h16" />);
export const FilterIcon = icon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
  </>,
);
