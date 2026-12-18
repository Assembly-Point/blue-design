/**
 * BrandMark.tsx: the Blue Design logo, a filled circle (the point) in the theme's accent.
 *
 * Where it lives: apps/site/src. Shown in the side menu header and the phone header.
 * Problem: the mark must read as the design system, and follow light, dark and every skin without a separate asset.
 * What it does: one circle drawn with the accent token, so a skin that changes the accent changes the logo.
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
      <circle cx="12" cy="12" r="10" fill="var(--ap-accent)" />
    </svg>
  );
}
