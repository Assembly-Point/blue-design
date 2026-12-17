import { EconomyButton } from '@apds/adaptive';
import { openCommandPalette, PaletteHost, type PaletteItem } from '@apds/commands';
import { announce, NotificationBell, ToastHost } from '@apds/feedback';
import { BuildBanner, BuildCi } from '@apds/shell';
import { BlueLightFilter, useTheme } from '@apds/tokens';
import { Button, Footer, LanguageSwitcher, ThemeToggle } from '@apds/ui';
import { Link, Outlet, useNavigate } from '@tanstack/react-router';
import {
  Bell,
  BookOpen,
  CalendarRange,
  ListChecks,
  Moon,
  Search,
  Settings,
  Shapes,
  Sparkles,
  Volume2,
  WifiOff,
} from 'lucide-react';
import { useAppT } from './catalog.app';
import { itemsStore } from './store';

export function Layout() {
  const navigate = useNavigate();
  const { resolvedMode, setMode } = useTheme();
  const t = useAppT();

  const commands: PaletteItem[] = [
    {
      id: 'components',
      label: t('Demo.Layout.Palette.Components.Label'),
      icon: Shapes,
      run: () => void navigate({ to: '/' }),
    },
    {
      id: 'sync',
      label: t('Demo.Layout.Palette.OfflineList.Label'),
      icon: ListChecks,
      run: () => void navigate({ to: '/sync' }),
    },
    {
      id: 'assistant',
      label: t('Demo.Layout.Palette.Assistant.Label'),
      icon: Sparkles,
      run: () => void navigate({ to: '/assistant' }),
    },
    {
      id: 'audio',
      label: t('Demo.Layout.Palette.Audio.Label'),
      icon: Volume2,
      run: () => void navigate({ to: '/audio' }),
    },
    {
      id: 'theme',
      label: t('Demo.Layout.Palette.Theme.Label'),
      icon: Moon,
      run: () => setMode(resolvedMode === 'dark' ? 'light' : 'dark'),
    },
    {
      id: 'offline',
      label: t('Demo.Layout.Palette.Offline.Label'),
      icon: WifiOff,
      run: () => {
        const s = itemsStore.getState();
        s.setOnline(!s.online);
      },
    },
    {
      id: 'toast',
      label: t('Demo.Layout.Palette.Toast.Label'),
      icon: Bell,
      run: () =>
        announce({
          level: 'success',
          title: t('Demo.Layout.Palette.Toast.Title'),
          source: t('Demo.Layout.Palette.Toast.Source'),
        }),
    },
    {
      id: 'wiki',
      label: t('Demo.Layout.Palette.Wiki.Label'),
      icon: BookOpen,
      run: () => window.location.assign('/design/'),
    },
  ];

  return (
    <div className="mx-auto flex min-h-dvh max-w-4xl flex-col gap-6 px-5 py-6 min-[1500px]:max-w-6xl min-[2200px]:max-w-[96rem] [@media(max-height:479px)]:gap-3 [@media(max-height:479px)]:py-2">
      <header className="flex flex-wrap items-center gap-2">
        <span className="mr-2 flex items-center gap-2 font-semibold">
          <i className="block size-4.5 rounded-full bg-acc" />
          {t('Demo.Layout.Brand.Title')}
        </span>
        <Link to="/" className="no-underline" activeOptions={{ exact: true }}>
          <Button variant="ghost" icon={<Shapes className="size-4" />}>
            {t('Demo.Layout.Nav.Components.Label')}
          </Button>
        </Link>
        <Link to="/sync" className="no-underline">
          <Button variant="ghost" icon={<ListChecks className="size-4" />}>
            {t('Demo.Layout.Nav.OfflineList.Label')}
          </Button>
        </Link>
        <Link to="/assistant" className="no-underline">
          <Button variant="ghost" icon={<Sparkles className="size-4" />}>
            {t('Demo.Layout.Nav.Assistant.Label')}
          </Button>
        </Link>
        <Link to="/audio" className="no-underline">
          <Button variant="ghost" icon={<Volume2 className="size-4" />}>
            {t('Demo.Layout.Nav.Audio.Label')}
          </Button>
        </Link>
        <Link to="/data" className="no-underline">
          <Button variant="ghost" icon={<CalendarRange className="size-4" />}>
            {t('Demo.Layout.Nav.Data.Label')}
          </Button>
        </Link>
        <Link to="/settings" className="no-underline">
          <Button variant="ghost" icon={<Settings className="size-4" />}>
            {t('Demo.Layout.Nav.Settings.Label')}
          </Button>
        </Link>
        <a href="/design/" className="no-underline">
          <Button variant="ghost" icon={<BookOpen className="size-4" />}>
            {t('Demo.Layout.Nav.Wiki.Label')}
          </Button>
        </a>
        <span className="ml-auto flex items-center gap-1 text-xs text-mute">
          <Button
            variant="ghost"
            icon={<Search className="size-4" />}
            aria-label={t('Demo.Layout.Search.Label')}
            onClick={openCommandPalette}
          >
            <kbd className="pointer-coarse:hidden">{'Ctrl+K'}</kbd>
          </Button>
          <BuildCi />
          <EconomyButton />
          <NotificationBell />
          <LanguageSwitcher variant="toggle" />
          <ThemeToggle />
        </span>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer
        healthUrl="/design/api/health"
        commitUrl="https://github.com/AldeRoberge/apds/commit/"
        links={[{ label: t('Demo.Layout.Footer.Changelog.Label'), href: '/design/changelog' }]}
      />
      <PaletteHost items={commands} />
      <BuildBanner />
      <ToastHost />
      <BlueLightFilter />
    </div>
  );
}
