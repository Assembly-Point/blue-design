/**
 * BatteryLeaf.tsx: the economy mode mark, a battery with a leaf inside
 * This small SVG icon is how Blue Design shows that a page has switched to economy mode.
 * Economy mode is the lighter setting every app can fall back to on a weak device (see the adaptive performance section of the wiki).
 * It is a plain React component, so it inherits colour and size from its parent like any lucide icon.
 * Panel.tsx, EconomyBadge.tsx and the mode picker all reuse it, so the leaf looks the same everywhere.
 * Change the drawing here and every economy indicator in every app follows.
 */

import type { SVGProps } from 'react';

/** A battery with a leaf inside: the economy mode mark. Inherits colour and size like a lucide icon. */
export function BatteryLeaf({ size = 20, ...rest }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <rect x="2" y="6" width="17" height="12" rx="2.5" />
      <path d="M22 10.5v3" />
      <path
        d="M7 15c.1-2.4 1.8-4 5.5-4.2-.1 3.4-1.9 5-5.5 4.2z"
        fill="currentColor"
        fillOpacity={0.25}
      />
      <path d="M7 15l2.6-2.4" />
    </svg>
  );
}
