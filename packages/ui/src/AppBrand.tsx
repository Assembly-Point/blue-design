/**
 * AppBrand.tsx: the app's mark and name, as it appears at the top left of an app.
 *
 * Where it lives: packages/ui, used by app headers and side rails. The Blue Design rule: the mark is
 * clearly bigger than the wordmark (mark 2rem, name 1.125rem), as in Blue List. Never size them
 * the same. The mark is decorative: the name (or aria-label) is what gets read.
 */
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

export interface AppBrandProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** The app's icon (svg). It is sized here, so pass it without a size. */
  mark: ReactNode;
  name: string;
  /** Hide the name on narrow screens and keep the mark. */
  compact?: boolean;
}

export function AppBrand({
  mark,
  name,
  compact = false,
  className,
  href = '#',
  ...rest
}: AppBrandProps) {
  return (
    <a
      href={href}
      aria-label={compact ? name : undefined}
      className={cn(
        'inline-flex shrink-0 items-center gap-2 text-fg no-underline rounded-blue-design-sm',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc',
        className,
      )}
      {...rest}
    >
      <span
        aria-hidden="true"
        className="inline-flex size-8 items-center justify-center text-acc [&>svg]:size-full"
      >
        {mark}
      </span>
      <span className={cn('text-lg font-bold leading-none', compact && 'max-sm:sr-only')}>
        {name}
      </span>
    </a>
  );
}
