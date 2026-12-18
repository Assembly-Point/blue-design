/**
 * Skeleton.tsx: a grey placeholder shaped like the content that is loading.
 *
 * Where it lives: packages/ui. Show it in place of a list, card or paragraph while its data
 * arrives, so the layout does not jump when the real content lands.
 *
 * What it gives you: a block of a given width and height (CSS lengths), a round option for
 * avatars, and the Skeleton.Group wrapper that marks the whole area busy for screen readers. The
 * label is required and is read once; the placeholder blocks themselves are hidden from readers.
 *
 * Worth knowing: the shimmer is a slow fade of opacity, and it stops for users who prefer reduced
 * motion. The block never changes size while it animates.
 */
import type { CSSProperties, ReactNode } from 'react';
import { cn } from './cn';

export interface SkeletonProps {
  width?: string;
  height?: string;
  round?: boolean;
  className?: string;
}

export function Skeleton({
  width = '100%',
  height = '1rem',
  round = false,
  className,
}: SkeletonProps) {
  const style: CSSProperties = { width, height };
  return (
    <span
      aria-hidden="true"
      style={style}
      className={cn(
        'block animate-pulse bg-[var(--ap-hover)] motion-reduce:animate-none',
        round ? 'rounded-full' : 'rounded-blue-design-sm',
        className,
      )}
    />
  );
}

export interface SkeletonGroupProps {
  /** Read once by screen readers, for example "Loading projects". */
  label: string;
  children: ReactNode;
  className?: string;
}

function SkeletonGroup({ label, children, className }: SkeletonGroupProps) {
  return (
    <div
      role="status"
      aria-label={label}
      aria-busy="true"
      className={cn('flex flex-col gap-2', className)}
    >
      {children}
    </div>
  );
}

Skeleton.Group = SkeletonGroup;
