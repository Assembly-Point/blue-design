/**
 * Breadcrumbs.tsx: the trail of places above a page or a selection, one click back to each.
 *
 * Where it lives: packages/ui. The site (above every page), the Tree and the builder inspector all use
 * it, so a trail looks and behaves the same everywhere. Storage's route crumbs are the reference.
 *
 * What it gives you: <Breadcrumbs items={[{ id, label, href, icon }, ...]} />. Every crumb but the last
 * is a way back (a link through `renderLink`, or a button when it has `onSelect`); the last is the
 * current place (aria-current="page"). One line always: the current place takes the room that is left,
 * the places between shrink with an ellipsis before anything wraps, and on a phone the middle ones show
 * only their icon (their names stay for screen readers).
 *
 * Worth knowing: when a page already shows its own title, pass the trail without the current page
 * (the way Storage does). Give each crumb an icon so the collapsed phone view still reads.
 */
import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { crumbRole } from './breadcrumbs-model';
import { useUiT } from './catalog';
import { cn } from './cn';

export interface Crumb {
  id: string;
  label: string;
  /** Where a click goes. Without it (and without onSelect) the crumb is plain text. */
  href?: string;
  /** Called instead of following href, for trails over state rather than URLs. */
  onSelect?: () => void;
  icon?: ReactNode;
}

export interface BreadcrumbsProps {
  items: readonly Crumb[];
  /** Draws a crumb's link (a router Link, say). Defaults to a plain anchor. */
  renderLink?: (crumb: Crumb, link: { className: string; children: ReactNode }) => ReactNode;
  /** `title` sets the trail in the page title size, for pages whose trail is their heading. */
  size?: 'default' | 'title';
  /** Overrides the nav's accessible name (default: "Fil d’Ariane" / "Breadcrumbs"). */
  label?: string;
  className?: string;
}

const part = 'flex min-h-8 min-w-0 items-center gap-1 rounded-blue-design-sm px-1';
const linkClass = cn(
  part,
  'cursor-pointer border-0 bg-transparent font-[inherit] text-mute no-underline hover:bg-ap-hover hover:text-fg active:bg-ap-press focus-visible:outline-2 focus-visible:outline-acc',
);

export function Breadcrumbs({
  items,
  renderLink,
  size = 'default',
  label,
  className,
}: BreadcrumbsProps) {
  const t = useUiT();
  if (!items.length) return null;
  const count = items.length;
  const title = size === 'title';
  return (
    <nav
      aria-label={label ?? t('Ui.Breadcrumbs.Label')}
      data-testid="breadcrumbs"
      className={cn(
        'min-w-0 max-w-full text-sm text-mute',
        title && 'text-2xl font-bold',
        className,
      )}
    >
      <ol className="m-0 flex min-w-0 list-none flex-nowrap items-center gap-0.5 overflow-hidden p-0">
        {items.map((crumb, i) => {
          const role = crumbRole(i, count);
          const last = role === 'last' || role === 'only';
          // Without an icon a collapsed crumb would vanish, so only crumbs with one fold to it.
          const fold = role === 'middle' && !!crumb.icon;
          const body = (
            <>
              {crumb.icon ? (
                <span
                  className={cn('inline-flex flex-none text-mute', title && '[&_svg]:size-5.5')}
                  aria-hidden
                >
                  {crumb.icon}
                </span>
              ) : null}
              <span className={cn('min-w-0 truncate whitespace-nowrap', fold && 'max-md:sr-only')}>
                {crumb.label}
              </span>
            </>
          );
          const go = crumb.onSelect;
          let inner: ReactNode;
          if (last) {
            inner = (
              <span aria-current="page" className={cn(part, 'flex-1 font-semibold text-fg')}>
                {body}
              </span>
            );
          } else if (go) {
            inner = (
              <button type="button" onClick={go} className={linkClass}>
                {body}
              </button>
            );
          } else if (crumb.href) {
            const link = { className: cn(linkClass, fold && 'max-md:px-1.5'), children: body };
            inner = renderLink ? (
              renderLink(crumb, link)
            ) : (
              <a href={crumb.href} className={link.className}>
                {body}
              </a>
            );
          } else {
            inner = <span className={part}>{body}</span>;
          }
          return (
            <li
              key={crumb.id}
              title={crumb.label}
              className={cn(
                'flex min-h-8 min-w-0 items-center gap-0.5 whitespace-nowrap',
                last ? 'flex-1' : 'shrink',
              )}
            >
              {i > 0 ? <ChevronRight className="size-3.5 flex-none text-mute" aria-hidden /> : null}
              {inner}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
