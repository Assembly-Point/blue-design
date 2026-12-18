/**
 * BrandMark.tsx: the Bleuet logo, a blueberry with its crown, drawn in the theme's blue.
 *
 * Where it lives: apps/site/src. Shown in the side menu header and the phone header.
 * Problem: the product is a blueberry tool, so its mark must read as a berry, not as the green accent dot of the
 * design system, and it must follow light and dark.
 * What it does: a round berry in --ap-info with a small five point crown and a soft highlight, all token colours.
 */
import { cn } from '@blue-design/ui';

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn('size-5 shrink-0', className)}
      focusable="false"
    >
      <circle cx="12" cy="12.5" r="10" fill="var(--ap-info)" />
      <path
        d="M12 7.6l1.3 3 3.2.3-2.4 2.1.7 3.2-2.8-1.7-2.8 1.7.7-3.2-2.4-2.1 3.2-.3z"
        fill="var(--ap-bg)"
        opacity="0.55"
      />
      <path
        d="M6.6 8.4a7 7 0 0 1 4-2.8"
        fill="none"
        stroke="var(--ap-text)"
        strokeLinecap="round"
        strokeWidth="1.4"
        opacity="0.4"
      />
    </svg>
  );
}
