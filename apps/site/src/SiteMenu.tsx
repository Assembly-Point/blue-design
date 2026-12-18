/**
 * SiteMenu.tsx: the left menu of the app (desktop sidebar, collapsed rail and phone drawer).
 *
 * Where it lives: apps/site/src. Layout mounts it once next to the page.
 * Problem: the menu showed 40 rows at once, with grips and eye icons on every row, and its footer controls
 * scrolled out of sight. It must feel like the sidebar of a real product and always say where you are.
 * What it does: fills the SidePanel from the nav tree: a header (the Bleuet mark and a pinned search field that
 * opens the command palette), the list (two small caps groups, only the section of the current page open), and
 * a footer that is always in view (theme, design lens, economy, notifications, language, build status).
 * Gotcha: the footer shows on phones too, since the drawer is the only place the phone header has no room for
 * language and economy; the theme and lens buttons live in the phone header, so the drawer hides its copies.
 */
import { EconomyButton } from '@blue-design/adaptive';
import { openCommandPalette } from '@blue-design/commands';
import { NotificationBell } from '@blue-design/feedback';
import { useLocale } from '@blue-design/i18n';
import { BuildCi } from '@blue-design/shell';
import { cn, LanguageSwitcher, SidePanel, type SidePanelNode, ThemeToggle } from '@blue-design/ui';
import { Link } from '@tanstack/react-router';
import { Search } from 'lucide-react';
import type { Ref } from 'react';
import { BrandMark } from './BrandMark';
import { LensButton } from './farm/LensButton';
import { useSiteT } from './i18n';
import { navText } from './navItems.i18n';

export function SiteMenu({
  tree,
  current,
  open,
  navRef,
}: {
  tree: SidePanelNode[];
  current: string;
  open: boolean;
  navRef: Ref<HTMLElement>;
}) {
  const t = useSiteT();
  const { locale } = useLocale();
  const lang = locale === 'fr' ? 'fr' : 'en';
  const themeLabels = {
    toLight: t('Site.Theme.ToLight.Action'),
    toDark: t('Site.Theme.ToDark.Action'),
  };
  return (
    <SidePanel
      id="site"
      navId="site-nav"
      navRef={navRef}
      ariaLabel={navText(lang, 'Nav.Menu.Label')}
      nodes={tree}
      current={current}
      labels={{
        collapse: t('Site.Panel.Collapse.Label'),
        expand: t('Site.Panel.Expand.Label'),
        resize: t('Site.Panel.Resize.Label'),
        customize: t('Site.Panel.Customize.Label'),
        done: t('Site.Panel.Done.Action'),
        reset: t('Site.Panel.Reset.Action'),
        hide: t('Site.Panel.Hide.Label'),
        show: t('Site.Panel.Show.Label'),
        up: t('Site.Panel.Up.Label'),
        down: t('Site.Panel.Down.Label'),
      }}
      className={cn(
        'fixed left-0 z-20 transition-transform',
        // Phones: the drawer sits between the header and the bottom bar, so its footer stays in view.
        'top-(--ap-bar) bottom-[calc(3.5rem+env(safe-area-inset-bottom,0px))] md:static md:top-auto md:bottom-auto md:translate-x-0',
        open ? 'translate-x-0' : 'max-md:invisible -translate-x-full',
      )}
      renderLink={(n, { className, children, 'aria-current': ariaCurrent }) =>
        n.href?.startsWith('/design/') ? (
          <a href={n.href} className={className} title={n.label} aria-current={ariaCurrent}>
            {children}
          </a>
        ) : (
          <Link to={n.href ?? '/'} className={className} title={n.label} aria-current={ariaCurrent}>
            {children}
          </Link>
        )
      }
      header={(rail) => (
        <div className="flex flex-col gap-3">
          <Link
            to="/"
            className={cn(
              'hidden items-center gap-2.5 rounded-blue-design-sm px-2.5 font-semibold text-fg no-underline md:flex',
              rail && 'justify-center px-0',
            )}
            aria-label={navText(lang, 'Nav.Farm.Group.Label')}
          >
            <BrandMark className="size-6" />
            {!rail && (
              <span className="text-lg tracking-tight">
                {navText(lang, 'Nav.Farm.Group.Label')}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={openCommandPalette}
            aria-label={rail ? t('Site.Search.Label') : undefined}
            aria-keyshortcuts="Control+K"
            title={rail ? t('Site.Search.Label') : undefined}
            className={cn(
              'flex min-w-0 cursor-pointer items-center gap-2 rounded-blue-design-sm border border-line bg-bg px-2.5 py-1.5 text-sm text-mute transition-colors hover:border-acc hover:text-fg',
              rail && 'justify-center px-0',
            )}
          >
            <Search className="size-4 shrink-0" aria-hidden />
            {!rail && (
              <>
                <span className="min-w-0 flex-1 truncate text-left">{t('Site.Search.Label')}</span>
                <kbd className="rounded-blue-design-sm border border-line px-1 font-mono text-[0.68rem] pointer-coarse:hidden">
                  {'Ctrl+K' /* i18n-ignore: key name */}
                </kbd>
              </>
            )}
          </button>
        </div>
      )}
      footer={(rail) => (
        <div
          role="group"
          aria-label={navText(lang, 'Nav.Controls.Label')}
          className={cn('flex flex-col gap-2', rail && 'items-center')}
        >
          {/* The theme and lens buttons sit in the phone header, so the drawer hides its copies. */}
          <span className="max-md:hidden">
            <LensButton compact={rail} />
          </span>
          <div className={cn('flex flex-wrap items-center gap-1', rail && 'flex-col')}>
            <span className="max-md:hidden">
              <ThemeToggle labels={themeLabels} />
            </span>
            <EconomyButton />
            <NotificationBell />
            <LanguageSwitcher variant="toggle" />
            <BuildCi lang={locale} />
          </div>
        </div>
      )}
    />
  );
}
