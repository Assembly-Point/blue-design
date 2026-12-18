/**
 * SkeletonPresets.tsx: ready-made placeholder shapes for text, avatars, cards, lists, tables and pages.
 *
 * Where it lives: packages/ui, next to Skeleton.tsx. A view picks the preset that matches what it
 * is about to show, so the loading state has the same layout as the content and nothing jumps.
 *
 * What it gives you: SkeletonText, SkeletonAvatar, SkeletonCard, SkeletonList, SkeletonTable,
 * SkeletonPage, SkeletonGrid, SkeletonForm and SkeletonDetail. Each group presets wrap their blocks in Skeleton.Group and are read once by screen
 * readers under `label` (defaults to "Loading content" in the page language).
 *
 * Worth knowing: the presets only draw shapes. The real content replaces them when data arrives;
 * use LoadingView (loadPhase.ts) to switch between them.
 */
import type { CSSProperties } from 'react';
import { useUiT } from './catalog';
import { cn } from './cn';
import { Skeleton } from './Skeleton';

/** Shared label handling: the caller's label wins, else the translated default. */
function useLabel(label?: string): string {
  const t = useUiT();
  return label ?? t('Ui.Skeleton.Loading.Label');
}

export interface SkeletonTextProps {
  /** Number of lines. The last line is shorter, like a paragraph end. */
  lines?: number;
  label?: string;
  className?: string;
}

export function SkeletonText({ lines = 3, label, className }: SkeletonTextProps) {
  const name = useLabel(label);
  return (
    <Skeleton.Group label={name} className={className}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton
          // Placeholders have no identity; their position is the only thing that matters.
          // biome-ignore lint/suspicious/noArrayIndexKey: static decorative list
          key={i}
          height="0.875rem"
          width={i === lines - 1 && lines > 1 ? '60%' : '100%'}
        />
      ))}
    </Skeleton.Group>
  );
}

export interface SkeletonAvatarProps {
  size?: string;
  className?: string;
}

/** A round placeholder for a profile picture or an icon. Decorative: it carries no label. */
export function SkeletonAvatar({ size = '2.5rem', className }: SkeletonAvatarProps) {
  return <Skeleton width={size} height={size} round className={cn('shrink-0', className)} />;
}

export interface SkeletonCardProps {
  label?: string;
  className?: string;
}

/** A bordered card: a title line, two text lines and a footer block. */
export function SkeletonCard({ label, className }: SkeletonCardProps) {
  const name = useLabel(label);
  return (
    <Skeleton.Group label={name} className={className}>
      <CardBlocks />
    </Skeleton.Group>
  );
}

/** The blocks of one card, without a live region, so a page can hold several cards. */
function CardBlocks() {
  return (
    <div className="flex flex-col gap-2 rounded-blue-design border border-line bg-panel p-4">
      <Skeleton height="1.125rem" width="55%" />
      <Skeleton height="0.875rem" />
      <Skeleton height="0.875rem" width="80%" />
      <Skeleton height="2rem" width="6rem" className="mt-2" />
    </div>
  );
}

export interface SkeletonListProps {
  rows?: number;
  /** Show a round avatar at the start of each row. */
  avatar?: boolean;
  label?: string;
  className?: string;
}

export function SkeletonList({ rows = 4, avatar = false, label, className }: SkeletonListProps) {
  const name = useLabel(label);
  return (
    <Skeleton.Group label={name} className={cn('gap-3', className)}>
      {Array.from({ length: rows }, (_, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: static decorative list
          key={i}
          className="flex items-center gap-3 border-b border-line py-3"
        >
          {avatar && <SkeletonAvatar size="2rem" />}
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton height="0.875rem" width={`${60 + ((i * 17) % 35)}%`} />
            <Skeleton height="0.75rem" width="35%" />
          </div>
        </div>
      ))}
    </Skeleton.Group>
  );
}

export interface SkeletonTableProps {
  rows?: number;
  columns?: number;
  label?: string;
  className?: string;
}

/** A table-shaped grid: a header row, then body rows, all the same column count. */
export function SkeletonTable({ rows = 5, columns = 3, label, className }: SkeletonTableProps) {
  const name = useLabel(label);
  const style: CSSProperties = { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` };
  return (
    <Skeleton.Group
      label={name}
      className={cn('rounded-blue-design border border-line p-3', className)}
    >
      <div className="grid gap-3 border-b border-line pb-3" style={style}>
        {Array.from({ length: columns }, (_, c) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static decorative grid
          <Skeleton key={c} height="0.75rem" width="60%" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: static decorative grid
          key={r}
          className="grid gap-3 py-2"
          style={style}
        >
          {Array.from({ length: columns }, (_, c) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static decorative grid
            <Skeleton key={c} height="0.875rem" width={c === 0 ? '80%' : '60%'} />
          ))}
        </div>
      ))}
    </Skeleton.Group>
  );
}

export interface SkeletonPageProps {
  /** Number of cards under the heading. */
  blocks?: number;
  label?: string;
  className?: string;
}

/** A whole page: a heading, an intro line and a stack of cards. */
export function SkeletonPage({ blocks = 3, label, className }: SkeletonPageProps) {
  const name = useLabel(label);
  return (
    <Skeleton.Group label={name} className={cn('gap-5', className)}>
      <div className="flex flex-col gap-2">
        <Skeleton height="2.25rem" width="45%" />
        <Skeleton height="0.875rem" width="70%" />
      </div>
      {Array.from({ length: blocks }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static decorative list
        <CardBlocks key={i} />
      ))}
    </Skeleton.Group>
  );
}

export interface SkeletonGridProps {
  /** Number of tiles. */
  tiles?: number;
  label?: string;
  className?: string;
}

/** A grid of picture tiles, the shape of a gallery or a set of project cards. */
export function SkeletonGrid({ tiles = 6, label, className }: SkeletonGridProps) {
  const name = useLabel(label);
  return (
    <Skeleton.Group
      label={name}
      className={cn('grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3', className)}
    >
      {Array.from({ length: tiles }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static decorative grid
        <div key={i} data-skeleton="tile" className="flex flex-col gap-2">
          <Skeleton height="auto" className="aspect-[8/5]" />
          <Skeleton height="0.875rem" width="75%" />
          <Skeleton height="0.75rem" width="45%" />
        </div>
      ))}
    </Skeleton.Group>
  );
}

export interface SkeletonFormProps {
  /** Number of labelled fields above the buttons. */
  fields?: number;
  label?: string;
  className?: string;
}

/** A form: labelled fields and a row of buttons. */
export function SkeletonForm({ fields = 3, label, className }: SkeletonFormProps) {
  const name = useLabel(label);
  return (
    <Skeleton.Group label={name} className={cn('gap-5', className)}>
      {Array.from({ length: fields }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static decorative list
        <div key={i} data-skeleton="field" className="flex flex-col gap-2">
          <Skeleton height="0.75rem" width="25%" />
          <Skeleton height="2.5rem" />
        </div>
      ))}
      <div className="flex gap-2">
        <Skeleton height="2.5rem" width="7rem" />
        <Skeleton height="2.5rem" width="5rem" />
      </div>
    </Skeleton.Group>
  );
}

export interface SkeletonDetailProps {
  label?: string;
  className?: string;
}

/** A detail page: a large picture with a title and actions, then two sections of text. */
export function SkeletonDetail({ label, className }: SkeletonDetailProps) {
  const name = useLabel(label);
  return (
    <Skeleton.Group label={name} className={cn('gap-6', className)}>
      <div className="flex items-center gap-4">
        <Skeleton width="6rem" height="6rem" className="shrink-0 rounded-blue-design" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Skeleton height="1.5rem" width="55%" />
          <Skeleton height="0.875rem" width="35%" />
        </div>
      </div>
      <div className="flex gap-2">
        <Skeleton height="2.25rem" width="7rem" />
        <Skeleton height="2.25rem" width="5rem" />
      </div>
      {['first', 'second'].map((section) => (
        <div key={section} className="flex flex-col gap-2 border-t border-line pt-4">
          <Skeleton height="1rem" width="30%" />
          <Skeleton height="0.875rem" />
          <Skeleton height="0.875rem" width="85%" />
        </div>
      ))}
    </Skeleton.Group>
  );
}
