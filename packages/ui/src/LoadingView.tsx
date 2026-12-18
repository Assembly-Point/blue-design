/**
 * LoadingView.tsx: shows a skeleton until a view has content, then the content, and dims it gently
 * while a refresh runs.
 *
 * Where it lives: packages/ui. Wrap the part of a view that depends on data; pass the skeleton that
 * matches its layout and an optional error node.
 *
 * What it gives you: <LoadingView state={...} skeleton={...} error={...}>children</LoadingView>.
 * Children stay mounted during a refresh, so scroll position, focus and typed text survive it.
 *
 * Worth knowing: the dim is opacity only (no size or position change), and the transition is off
 * for reduced motion.
 */
import type { ReactNode } from 'react';
import { cn } from './cn';
import { type LoadState, resolveLoadPhase } from './loadPhase';

export interface LoadingViewProps {
  state: LoadState;
  skeleton: ReactNode;
  error?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function LoadingView({ state, skeleton, error, children, className }: LoadingViewProps) {
  const phase = resolveLoadPhase(state);
  if (phase === 'loading') return <>{skeleton}</>;
  if (phase === 'error') return <>{error ?? null}</>;
  return (
    <div
      data-phase={phase}
      aria-busy={phase === 'refreshing' ? true : undefined}
      className={cn(
        'transition-opacity duration-150 motion-reduce:transition-none',
        phase === 'refreshing' && 'opacity-70',
        className,
      )}
    >
      {children}
    </div>
  );
}
