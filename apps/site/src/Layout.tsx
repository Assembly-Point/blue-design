import { EconomyButton } from '@blue-design/adaptive';
import {
  aiMode,
  aiSource,
  openCommandPalette,
  PaletteHost,
  type PaletteItem,
} from '@blue-design/commands';
import { NotificationBell, ToastHost } from '@blue-design/feedback';
import { useLocale } from '@blue-design/i18n';
import { Meta, pageMeta } from '@blue-design/meta';
import { BuildBanner, BuildCi, MobileNav, type NavItem, SwUpdateBanner } from '@blue-design/shell';
import { BlueLightFilter } from '@blue-design/tokens';
import {
  Button,
  cn,
  Dialog,
  Footer,
  LanguageSwitcher,
  SidePanel,
  ThemeToggle,
} from '@blue-design/ui';
import { Link, Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { Menu, Newspaper, Play, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { type AiPreview, makeAiAsk } from './AiPalette';
import { postText, SITE_POSTS } from './blog-posts';
import { SiteCrumbs } from './crumbs';
import { DEMO_PAGES, demoHref } from './demoPages';
import { useSiteT } from './i18n';
import { NAV, navLabel, navTree } from './nav';
import { OnboardingGate } from './Onboarding';

/** Pages on the phone bottom bar; the others wait in the More sheet. */
const MOBILE_PINNED = ['/elements', '/components', '/roadmap', '/wiki'];

import { pageEntries } from './paletteEntries';
import { matchesShortcut } from './shortcutStore';

const FOCUSABLE = 'a[href], button:not([disabled])';
const menuButton = () => document.getElementById('site-menu');
/** Module level so the palette's listener is set up once; it reads the saved binding on each press. */
const matchesPalette = (e: KeyboardEvent) => matchesShortcut(e, 'palette');

export function Layout() {
  const [open, setOpen] = useState(false);
  const [aiPreview, setAiPreview] = useState<AiPreview | null>(null);
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const drawer = useRef<HTMLElement>(null);
  const t = useSiteT();
  const themeLabels = {
    toLight: t('Site.Theme.ToLight.Action'),
    toDark: t('Site.Theme.ToDark.Action'),
  };
  const { locale } = useLocale();

  // Closes the drawer on each route change. The title and og/twitter tags come from <Meta> below.
  // biome-ignore lint/correctness/useExhaustiveDependencies: path is the trigger, not a value read
  useEffect(() => {
    setOpen(false);
  }, [path]);

  // The drawer is a modal on phones: Escape closes it, focus stays inside, and it follows the screen size.
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia('(min-width: 768px)');
    const close = () => {
      setOpen(false);
      menuButton()?.focus();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close();
      } else if (e.key === 'Tab') {
        const items = [
          menuButton(),
          ...Array.from(drawer.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []),
        ].filter((el): el is HTMLElement => !!el && el.offsetParent !== null);
        const first = items[0];
        const last = items[items.length - 1];
        if (!first || !last) return;
        const here = document.activeElement;
        if (e.shiftKey && here === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && here === last) {
          e.preventDefault();
          first.focus();
        } else if (!items.includes(here as HTMLElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const onResize = () => wide.matches && setOpen(false);
    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onResize);
    drawer.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onResize);
    };
  }, [open]);

  const tree = navTree(t, locale === 'fr' ? 'fr' : 'en');
  /** Phone bottom bar: the four most used pages, the rest of NAV in the More sheet. */
  const mobileItems: NavItem[] = NAV.map((n) => ({
    id: n.to,
    label: navLabel(t, n),
    icon: <n.Icon className="size-5" aria-hidden />,
    pinned: MOBILE_PINNED.includes(n.to),
  }));
  const activePath = path.replace(/\/+$/, '') || '/';

  const commands: PaletteItem[] = [
    ...pageEntries(t).map((e) => ({
      id: e.to,
      label: e.label,
      icon: e.icon,
      keywords: e.keywords,
      run: () => void navigate({ to: e.to }),
    })),
    ...SITE_POSTS.map((post) => {
      const text = postText(post, locale === 'fr' ? 'fr' : 'en');
      return {
        id: `/blog/${post.slug}`,
        label: text.title,
        icon: Newspaper,
        keywords: [...(post.tags ?? []), text.summary],
        run: () => void navigate({ to: '/blog/$slug', params: { slug: post.slug } }),
      };
    }),
    ...NAV.map((n) => ({
      id: n.to,
      label: navLabel(t, n),
      icon: n.Icon,
      run: () => void navigate({ to: n.to }),
    })),
    ...DEMO_PAGES.map((p) => ({
      id: demoHref(p),
      label: `${t('Site.Demo.Label')}: ${t(p.key as never)}`,
      icon: p.Icon,
      run: () => void navigate({ to: demoHref(p) }),
    })),
  ];

  return (
    <div className="flex h-dvh">
      <Meta {...pageMeta('/design', path.replace(/^\/design/, '') || '/', locale)} />
      <header className="fixed inset-x-0 top-0 z-30 flex h-(--ap-bar) items-center gap-2 border-b border-line bg-panel px-3 md:hidden">
        <Button
          id="site-menu"
          variant="ghost"
          icon={open ? <X className="size-4" /> : <Menu className="size-4" />}
          aria-label={open ? t('Site.Menu.Close.Action') : t('Site.Menu.Open.Action')}
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((o) => !o)}
        />
        <span className="flex items-center gap-2.5 whitespace-nowrap font-semibold">
          <i className="block size-4.5 shrink-0 rounded-full bg-acc" />
          <span className="max-[420px]:sr-only">Blue Design{/* i18n-ignore: brand name */}</span>
        </span>
        <span className="ml-auto flex items-center gap-1">
          <Button
            variant="ghost"
            icon={<Search className="size-4" />}
            aria-label={t('Site.Search.Open.Action')}
            onClick={openCommandPalette}
          />
          <EconomyButton />
          <LanguageSwitcher variant="toggle" />
          <ThemeToggle labels={themeLabels} />
        </span>
      </header>
      {open && (
        <button
          type="button"
          tabIndex={-1}
          aria-label={t('Site.Menu.Close.Action')}
          className="fixed inset-0 z-10 cursor-default border-0 bg-black/50 backdrop-blur-[2px] md:hidden"
          onClick={() => {
            setOpen(false);
            menuButton()?.focus();
          }}
        />
      )}
      <SidePanel
        id="site"
        navId="site-nav"
        navRef={drawer}
        ariaLabel={t('Site.Menu.Label')}
        defaultClosed
        nodes={tree}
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
          'fixed bottom-0 left-0 z-20 transition-transform',
          'top-(--ap-bar) md:static md:top-auto md:translate-x-0',
          open ? 'translate-x-0' : 'max-md:invisible -translate-x-full',
        )}
        renderLink={(n, { className, children }) =>
          n.href?.startsWith('/design/') ? (
            <a href={n.href} className={className} title={n.label}>
              {children}
            </a>
          ) : (
            <Link to={n.href ?? '/'} className={className} title={n.label}>
              {children}
            </Link>
          )
        }
        header={(rail) => (
          <div
            className={cn(
              'hidden items-center gap-2.5 px-2.5 pt-1 pb-4 font-semibold md:flex',
              rail && 'justify-center px-0',
            )}
          >
            <i className="block size-4.5 shrink-0 rounded-full bg-acc" />
            {!rail && 'Blue Design'}
          </div>
        )}
        footer={(rail) => (
          <div
            className={cn(
              'hidden flex-wrap items-center gap-1.5 px-1.5 pb-2 md:flex',
              rail && 'flex-col px-0',
            )}
          >
            <ThemeToggle labels={themeLabels} />
            <BuildCi lang={locale} />
            <EconomyButton />
            <NotificationBell />
            <LanguageSwitcher variant="toggle" />
            <button
              type="button"
              onClick={openCommandPalette}
              aria-label={rail ? t('Site.Search.Label') : undefined}
              aria-keyshortcuts="Control+K"
              className="flex cursor-pointer items-center gap-1.5 rounded-blue-design-sm border-0 bg-transparent px-2 py-1.5 text-xs text-mute hover:bg-fg/10"
            >
              <Search className="size-3.5" aria-hidden />
              {!rail && (
                <>
                  {t('Site.Search.Label')}
                  <kbd className="pointer-coarse:hidden">
                    {'Ctrl+K' /* i18n-ignore: key name */}
                  </kbd>
                </>
              )}
            </button>
          </div>
        )}
      />
      {/* The footer sits in the column flow, so the page always scrolls above it whatever its height. */}
      <div inert={open || undefined} className="flex min-w-0 flex-1 flex-col">
        {/* Desktop top-right switch: the phone header has its own copy above. */}
        <div className="hidden shrink-0 justify-end px-[clamp(20px,5vw,72px)] pt-3 md:flex">
          <ThemeToggle labels={themeLabels} />
        </div>
        <main className="min-h-0 flex-1 overflow-auto px-[clamp(20px,5vw,72px)] pt-[calc(var(--ap-bar)+1rem)] pb-6 md:pt-10 md:pb-10">
          <div className="mx-auto max-w-[72rem]">
            <SiteCrumbs tree={tree} path={path} />
            <Outlet />
          </div>
        </main>
        {/* Phones: the fixed MobileNav bar covers the bottom, so the footer reserves its height. */}
        <div className="shrink-0 pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] md:pb-0">
          <Footer
            lang={locale === 'fr' ? 'fr' : 'en'}
            healthUrl="/design/api/health"
            commitUrl="https://github.com/Assembly-Point/apds/commit/"
            changelogHref="/design/changelog"
            statusHref="/design/status"
          />
        </div>
      </div>
      <MobileNav
        items={mobileItems}
        active={activePath}
        onSelect={(id) => void navigate({ to: id })}
        maxBar={4}
      />
      <PaletteHost
        items={commands}
        placeholder={t('Site.Search.Placeholder')}
        shortcut={matchesPalette}
        modes={[aiMode(t('Site.Ai.Mode'))]}
        sources={[
          aiSource(
            makeAiAsk(commands, setAiPreview, {
              disabled: t('Site.Ai.Disabled.Label'),
              disabledHint: t('Site.Ai.Disabled.Hint'),
              error: t('Site.Ai.Error.Label'),
            }),
            t('Site.Ai.Mode'),
          ),
        ]}
      />
      <Dialog
        open={aiPreview !== null}
        onClose={() => setAiPreview(null)}
        title={t('Site.Ai.Preview.Title')}
        footer={
          <>
            <Button
              variant="ghost"
              icon={<X size={14} aria-hidden />}
              onClick={() => setAiPreview(null)}
            >
              {t('Site.Ai.Preview.Cancel.Action')}
            </Button>
            <Button
              icon={<Play size={14} aria-hidden />}
              onClick={() => {
                aiPreview?.run();
                setAiPreview(null);
              }}
            >
              {t('Site.Ai.Preview.Run.Action')}
            </Button>
          </>
        }
      >
        <p className="font-medium">{aiPreview?.label}</p>
        <p className="text-mute">{aiPreview?.explanation}</p>
      </Dialog>
      <BuildBanner lang={locale} />
      <SwUpdateBanner />
      <OnboardingGate />
      <ToastHost />
      <BlueLightFilter />
    </div>
  );
}
