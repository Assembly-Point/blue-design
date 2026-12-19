import {
  aiMode,
  aiSource,
  openCommandPalette,
  PaletteHost,
  type PaletteItem,
} from '@blue-design/commands';
import { ReconnectHost, ToastHost } from '@blue-design/feedback';
import { useLocale } from '@blue-design/i18n';
import { Meta, pageMeta } from '@blue-design/meta';
import {
  BuildBanner,
  buildCiFetcher,
  MobileNav,
  type NavItem,
  SwUpdateBanner,
  useCiRun,
} from '@blue-design/shell';
import { BlueLightFilter } from '@blue-design/tokens';
import { activeLeafId, Button, Dialog, Footer, ThemeToggle } from '@blue-design/ui';
import { Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { Menu, Newspaper, Play, Search, X } from 'lucide-react';
import { cloneElement, type ReactElement, useEffect, useRef, useState } from 'react';
import { type AiPreview, makeAiAsk } from './AiPalette';
import { BrandMark } from './BrandMark';
import { postText, SITE_POSTS } from './blog-posts';
import { SiteCrumbs } from './crumbs';
import { LensButton } from './farm/LensButton';
import { useSiteT } from './i18n';
import { NAV, navLabel, navLeaves, navTree } from './nav';
import { type NavItemKey, navText } from './navItems.i18n';
import { farmEntries, pageEntries } from './paletteEntries';
import { SiteMenu } from './SiteMenu';
import { matchesShortcut } from './shortcutStore';
import { deployJobs } from './siteJobs';

/** Module level so the deploy poll is one shared fetcher and does not restart on each render. */
const deployFetcher = buildCiFetcher();

/** Pages on the phone bottom bar, with a one word label that fits; every other page waits in the More sheet. */
const MOBILE_PINNED: Record<string, NavItemKey> = {
  '/': 'Nav.Short.Home.Label',
  '/app/orchard': 'Nav.Short.Scene.Label',
  '/app/kitchen': 'Nav.Short.Data.Label',
  '/app/buyers': 'Nav.Short.Mail.Label',
};

const FOCUSABLE = 'a[href], button:not([disabled])';
const menuButton = () => document.getElementById('site-menu');
/** Module level so the palette's listener is set up once; it reads the saved binding on each press. */
const matchesPalette = (e: KeyboardEvent) => matchesShortcut(e, 'palette');

/** Public share links (/share?v=) read like a note on a phone: no site menu, footer or palette around them. */
const BARE = /^(\/design)?\/share\/?$/;

export function Layout() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (BARE.test(path))
    return (
      <>
        <Outlet />
        <ToastHost />
      </>
    );
  return <SiteLayout />;
}

function SiteLayout() {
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
  const deploy = useCiRun(deployFetcher);
  const jobs = deployJobs(deploy.run, deploy.past, deploy.now, t('Site.Jobs.Deploy.Label'));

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

  const lang = locale === 'fr' ? 'fr' : 'en';
  const tree = navTree(t, lang);
  /** Phone bottom bar: the four pages a grower opens most, every other page of the menu in the More sheet. */
  const mobileItems: NavItem[] = navLeaves(tree).map((leaf) => ({
    id: leaf.href ?? leaf.id,
    label: MOBILE_PINNED[leaf.href ?? leaf.id]
      ? navText(lang, MOBILE_PINNED[leaf.href ?? leaf.id] as NavItemKey)
      : leaf.label,
    icon: cloneElement(leaf.icon as ReactElement<{ className?: string }>, { className: 'size-5' }),
    pinned: (leaf.href ?? leaf.id) in MOBILE_PINNED,
  }));
  const activePath = activeLeafId(tree, path) ?? '';
  /** The builder is a separate app: a plain navigation, not a router one. */
  const goTo = (id: string) => {
    if (id.startsWith('/design/')) window.location.assign(id);
    else void navigate({ to: id });
  };

  const commands: PaletteItem[] = [
    ...farmEntries(lang).map((e) => ({
      id: e.to,
      label: e.label,
      icon: e.icon,
      keywords: e.keywords,
      run: () => void navigate({ to: e.to }),
    })),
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
        <span className="flex items-center gap-2 whitespace-nowrap font-semibold">
          <BrandMark />
          <span className="max-[380px]:sr-only">{navText(lang, 'Nav.Brand.Label')}</span>
        </span>
        {/* Language, economy and the build pill sit in the drawer. */}
        <span className="ml-auto flex items-center gap-1">
          <Button
            variant="ghost"
            icon={<Search className="size-4" />}
            aria-label={t('Site.Search.Open.Action')}
            onClick={openCommandPalette}
          />
          <LensButton compact />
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
      <SiteMenu tree={tree} current={path} open={open} navRef={drawer} />
      {/* The footer sits in the column flow, so the page always scrolls above it whatever its height. */}
      <div inert={open || undefined} className="flex min-w-0 flex-1 flex-col">
        {/* relative: hidden labels (sr-only is absolute) stay inside the scroller, or a wide table widens the phone page. */}
        {/* The page scrolls here, so it takes focus for keyboard users (axe scrollable-region-focusable). */}
        <main
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the scrolling page must be reachable by keyboard
          tabIndex={0}
          className="relative min-h-0 flex-1 overflow-auto px-[clamp(20px,5vw,72px)] pt-[calc(var(--ap-bar)+1rem)] pb-[calc(4.5rem+2.5rem+env(safe-area-inset-bottom,0px))] md:pt-10 md:pb-10"
        >
          <div className="mx-auto max-w-[72rem]">
            <SiteCrumbs tree={tree} path={path} />
            <Outlet />
          </div>
        </main>
        {/* Phones: the footer floats just above the fixed MobileNav bar and takes no layout height; its
            overlay mode lets a drag that starts on it reach the page and scroll it. The main area
            above keeps extra bottom padding so the last lines are not hidden behind it. Desktop: a
            normal row under the page. */}
        <div className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] z-20 md:static md:z-auto md:shrink-0">
          <Footer
            overlay
            lang={locale === 'fr' ? 'fr' : 'en'}
            healthUrl="/design/api/health"
            commitUrl="https://github.com/Assembly-Point/apds/commit/"
            changelogHref="/design/changelog"
            statusHref="/design/status"
            links={[{ href: '/design/privacy', label: t('Site.Palette.Privacy.Title') }]}
            jobs={jobs}
          />
        </div>
      </div>
      <ReconnectHost healthUrl="/design/api/health" />
      <MobileNav items={mobileItems} active={activePath} onSelect={goTo} maxBar={4} />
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
      <ToastHost />
      <BlueLightFilter />
    </div>
  );
}
