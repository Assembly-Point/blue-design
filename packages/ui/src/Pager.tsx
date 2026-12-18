/**
 * Pager.tsx: a paged viewer (booklet, rules, slides) with first, previous, next and last controls.
 *
 * Where it lives: packages/ui, next to SplitPane and Tabs. Hexalt's /rules page is the reference.
 * Worth knowing: the page index is controlled (page + onPageChange), so the URL or the app can
 * own it. Arrow keys, PageUp/PageDown, Home and End work while focus is inside the viewer (on its buttons or page content).
 * Every button has an icon and a label from the ui catalog (fr and en).
 */
import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight } from 'lucide-react';
import { type KeyboardEvent, type ReactNode, useId } from 'react';
import { Button } from './Button';
import { useUiT } from './catalog';
import { cn } from './cn';
import { canGoNext, canGoPrev, clampPage, pageForKey } from './pager-model';

export interface PagerProps {
  /** Number of pages. */
  pages: number;
  /** Current page, 0 based. */
  page: number;
  onPageChange: (page: number) => void;
  /** Draws one page. */
  renderPage: (index: number) => ReactNode;
  /** Extra toolbar controls shown after the page buttons, e.g. a LanguageSwitcher. */
  trailing?: ReactNode;
  className?: string;
}

export function Pager({ pages, page, onPageChange, renderPage, trailing, className }: PagerProps) {
  const t = useUiT();
  const titleId = useId();
  const current = clampPage(page, pages);
  const hasPrev = canGoPrev(current, pages);
  const hasNext = canGoNext(current, pages);

  const go = (target: number) => {
    const next = clampPage(target, pages);
    if (next !== current) onPageChange(next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = pageForKey(event.key, current, pages);
    if (target === null) return;
    event.preventDefault();
    go(target);
  };

  return (
    <section
      className={cn('flex flex-col gap-3 outline-none', className)}
      aria-labelledby={titleId}
      onKeyDown={onKeyDown}
    >
      <h2 id={titleId} className="sr-only">
        {t('Ui.Pager.Label')}
      </h2>
      <div className="min-h-0 flex-1" aria-live="polite">
        {pages > 0 ? renderPage(current) : null}
      </div>
      <nav
        className="flex flex-wrap items-center justify-center gap-2"
        aria-label={t('Ui.Pager.Label')}
      >
        <Button
          variant="ghost"
          aria-label={t('Ui.Pager.First.Action')}
          title={t('Ui.Pager.First.Action')}
          icon={<ChevronFirst className="size-4" />}
          disabled={!hasPrev}
          onClick={() => go(0)}
        />
        <Button
          variant="ghost"
          aria-label={t('Ui.Pager.Prev.Action')}
          title={t('Ui.Pager.Prev.Action')}
          icon={<ChevronLeft className="size-4" />}
          disabled={!hasPrev}
          onClick={() => go(current - 1)}
        />
        <span className="min-w-24 text-center text-sm tabular-nums text-mute">
          {t('Ui.Pager.Position.Label', { page: pages > 0 ? current + 1 : 0, total: pages })}
        </span>
        <Button
          variant="ghost"
          aria-label={t('Ui.Pager.Next.Action')}
          title={t('Ui.Pager.Next.Action')}
          icon={<ChevronRight className="size-4" />}
          disabled={!hasNext}
          onClick={() => go(current + 1)}
        />
        <Button
          variant="ghost"
          aria-label={t('Ui.Pager.Last.Action')}
          title={t('Ui.Pager.Last.Action')}
          icon={<ChevronLast className="size-4" />}
          disabled={!hasNext}
          onClick={() => go(pages - 1)}
        />
        {trailing ? <div className="ms-2 flex items-center">{trailing}</div> : null}
      </nav>
    </section>
  );
}
