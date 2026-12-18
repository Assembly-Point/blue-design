/**
 * InspectorSection.tsx: the rating row and the footer actions of the Inspector.
 *
 * Context: the Inspector (Inspector.tsx) shows a star rating above its sections and a footer below
 * them with Revert, Previous or Next item, a dirty indicator and Save. Both are optional, so an app
 * that only edits fields gets the plain panel it had before.
 * What it implements: InspectorRating (five stars, hover previews the value, keys 1 to 5 set it,
 * 0 clears it, colour only on hover and focus) and InspectorFooter (Save is the primary action and
 * stays last in DOM order, on the right).
 * Gotcha: the rule for keys lives in inspector-model.ts (ratingForKey). Keep the stars as buttons
 * so Tab reaches them, and never change their size on hover.
 */

import { Button } from '@blue-design/ui';
import { Check, ChevronLeft, ChevronRight, RotateCcw, Star } from 'lucide-react';
import { useState } from 'react';
import { useDataT } from './catalog';
import { clampRating, ratingForKey, stepItem } from './inspector-model';
import { IconButton } from './table-parts';

const STARS = [1, 2, 3, 4, 5] as const;

export function InspectorRating({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (rating: number) => void;
  label: string;
}) {
  const t = useDataT();
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? value;
  return (
    <div
      role="radiogroup"
      aria-label={label}
      tabIndex={-1}
      onKeyDown={(e) => {
        const next = ratingForKey(e.key);
        if (next === null) return;
        e.preventDefault();
        onChange(clampRating(next));
      }}
      onMouseLeave={() => setHover(null)}
      className="flex items-center gap-0.5"
    >
      {STARS.map((n) => {
        const on = n <= shown;
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={n === value}
            aria-label={t('Data.Inspector.Rating.Stars', { count: n })}
            tabIndex={n === value || (value === 0 && n === 1) ? 0 : -1}
            onMouseEnter={() => setHover(n)}
            onFocus={() => setHover(n)}
            onBlur={() => setHover(null)}
            onClick={() => onChange(n === value ? 0 : n)}
            className="flex cursor-pointer items-center justify-center border-0 bg-transparent p-0.5 focus-visible:outline-2 focus-visible:outline-acc max-md:size-11"
          >
            <Star aria-hidden className={on ? 'size-4 fill-acc text-acc' : 'size-4 text-mute'} />
          </button>
        );
      })}
    </div>
  );
}

export function InspectorFooter({
  dirty,
  onSave,
  onRevert,
  onPrev,
  onNext,
  position,
}: {
  dirty: boolean;
  onSave: () => void;
  onRevert: () => void;
  /** Set both to show the item stepper; `position` is the zero-based index of the item. */
  onPrev?: () => void;
  onNext?: () => void;
  position?: { index: number; count: number };
}) {
  const t = useDataT();
  const stepper = onPrev && onNext && position;
  return (
    <footer className="flex flex-wrap items-center gap-2 border-t border-line px-3 py-2">
      <Button
        variant="ghost"
        icon={<RotateCcw className="size-4" aria-hidden />}
        onClick={onRevert}
        disabled={!dirty}
      >
        {t('Data.Inspector.Revert.Label')}
      </Button>
      {stepper && (
        <span className="flex items-center gap-1">
          <IconButton
            icon={<ChevronLeft className="size-4" />}
            label={t('Data.Inspector.Previous.Label')}
            disabled={position.index <= 0}
            onClick={() => onPrev()}
            className="max-md:size-11"
          />
          <span className="font-mono text-xs text-mute">
            {position.index + 1}/{position.count}
          </span>
          <IconButton
            icon={<ChevronRight className="size-4" />}
            label={t('Data.Inspector.Next.Label')}
            disabled={stepItem(position.index, position.count, 1) === position.index}
            onClick={() => onNext()}
            className="max-md:size-11"
          />
        </span>
      )}
      <span className="flex min-w-0 flex-1 items-center justify-end gap-2 text-xs text-mute">
        {dirty && (
          <span role="status" className="flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-full bg-acc-solid" />
            {t('Data.Inspector.Dirty.Label')}
          </span>
        )}
      </span>
      <Button
        variant="primary"
        className="ml-auto"
        icon={<Check className="size-4" aria-hidden />}
        onClick={onSave}
        disabled={!dirty}
      >
        {t('Data.Inspector.Save.Label')}
      </Button>
    </footer>
  );
}
