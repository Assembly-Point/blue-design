/**
 * Layout.tsx: the shell around every page of the demo, with the navigation, the global tools and the outlet.
 *
 * Where it lives: apps/demo/src, the root route in router.tsx. Every demo page renders inside its Outlet.
 * Problem: the demo must show the APDS chrome every app gets (menu, command palette, notifications,
 * theme, economy mode, offline indicator) in one place, so the pages stay about their own topic.
 * What it does: draws the header and side navigation, the light and dark toggle, the economy button,
 * the notification bell, the blue light filter, the command palette (Ctrl+K), and the toast host.
 * It also reads the offline list (itemsStore) to show the offline state.
 * Gotcha: the command palette lists the same routes as this navigation. Add a page in both places.
 */
import { EconomyButton } from '@apds/adaptive';
import { openCommandPalette, PaletteHost, type PaletteItem } from '@apds/commands';
import { announce, NotificationBell, ToastHost } from '@apds/feedback';
import { BlueLightFilter, useTheme } from '@apds/tokens';
import { Button, Footer, ThemeToggle } from '@apds/ui';
import { Link, Outlet, useNavigate } from '@tanstack/react-router';
import {
  Bell,
  BookOpen,
  CalendarRange,
  ListChecks,
  Moon,
  Search,
  Shapes,
  Sparkles,
  Volume2,
  WifiOff,
} from 'lucide-react';
import { itemsStore } from './store';

export function Layout() {
  const navigate = useNavigate();
  const { resolvedMode, setMode } = useTheme();

  const commands: PaletteItem[] = [
    {
      id: 'components',
      label: 'Go to components',
      icon: Shapes,
      run: () => void navigate({ to: '/' }),
    },
    {
      id: 'sync',
      label: 'Go to offline list',
      icon: ListChecks,
      run: () => void navigate({ to: '/sync' }),
    },
    {
      id: 'assistant',
      label: 'Go to assistant',
      icon: Sparkles,
      run: () => void navigate({ to: '/assistant' }),
    },
    {
      id: 'audio',
      label: 'Go to audio',
      icon: Volume2,
      run: () => void navigate({ to: '/audio' }),
    },
    {
      id: 'theme',
      label: 'Toggle theme',
      icon: Moon,
      run: () => setMode(resolvedMode === 'dark' ? 'light' : 'dark'),
    },
    {
      id: 'offline',
      label: 'Toggle offline mode',
      icon: WifiOff,
      run: () => {
        const s = itemsStore.getState();
        s.setOnline(!s.online);
      },
    },
    {
      id: 'toast',
      label: 'Show a notification',
      icon: Bell,
      run: () => announce({ level: 'success', title: 'Hello from the palette', source: 'Palette' }),
    },
    {
      id: 'wiki',
      label: 'Open the wiki',
      icon: BookOpen,
      run: () => window.location.assign('/design/'),
    },
  ];

  return (
    <div className="mx-auto flex min-h-dvh max-w-4xl flex-col gap-6 px-5 py-6 min-[1500px]:max-w-6xl min-[2200px]:max-w-[96rem] [@media(max-height:479px)]:gap-3 [@media(max-height:479px)]:py-2">
      <header className="flex flex-wrap items-center gap-2">
        <span className="mr-2 flex items-center gap-2 font-semibold">
          <i className="block size-4.5 rounded-full bg-acc" />
          APDS demo
        </span>
        <Link to="/" className="no-underline" activeOptions={{ exact: true }}>
          <Button variant="ghost" icon={<Shapes className="size-4" />}>
            Components
          </Button>
        </Link>
        <Link to="/sync" className="no-underline">
          <Button variant="ghost" icon={<ListChecks className="size-4" />}>
            Offline list
          </Button>
        </Link>
        <Link to="/assistant" className="no-underline">
          <Button variant="ghost" icon={<Sparkles className="size-4" />}>
            Assistant
          </Button>
        </Link>
        <Link to="/audio" className="no-underline">
          <Button variant="ghost" icon={<Volume2 className="size-4" />}>
            Audio
          </Button>
        </Link>
        <Link to="/data" className="no-underline">
          <Button variant="ghost" icon={<CalendarRange className="size-4" />}>
            Data
          </Button>
        </Link>
        <a href="/design/" className="no-underline">
          <Button variant="ghost" icon={<BookOpen className="size-4" />}>
            Wiki
          </Button>
        </a>
        <span className="ml-auto flex items-center gap-1 text-xs text-mute">
          <Button
            variant="ghost"
            icon={<Search className="size-4" />}
            aria-label="Search commands"
            onClick={openCommandPalette}
          >
            <kbd className="pointer-coarse:hidden">Ctrl+K</kbd>
          </Button>
          <EconomyButton />
          <NotificationBell />
          <ThemeToggle />
        </span>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer
        healthUrl="/design/api/health"
        commitUrl="https://github.com/AldeRoberge/apds/commit/"
        links={[{ label: 'Changelog', href: '/design/changelog' }]}
      />
      <PaletteHost items={commands} />
      <ToastHost />
      <BlueLightFilter />
    </div>
  );
}
