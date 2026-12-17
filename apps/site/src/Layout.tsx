import { Button, CommandPalette, cn, ThemeToggle } from '@apds/ui';
import { Link, Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { ExternalLink, Menu, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NAV } from './nav';

export function Layout() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    setOpen(false);
    const current = NAV.find((n) => n.to === path);
    document.title = current ? `APDS · ${current.label}` : 'Assembly Point Design System';
  }, [path]);

  const commands = [
    ...NAV.map(({ to, label, Icon }) => ({
      id: to,
      label,
      icon: <Icon className="size-4" />,
      run: () => void navigate({ to }),
    })),
    {
      id: 'demo',
      label: 'Open the demo app',
      icon: <ExternalLink className="size-4" />,
      run: () => window.location.assign('/design/demo/'),
    },
  ];

  return (
    <div className="flex h-dvh">
      <Button
        variant="secondary"
        className="fixed top-3 left-3 z-20 md:hidden"
        icon={<Menu className="size-4" />}
        aria-label="Menu"
        onClick={() => setOpen((o) => !o)}
      />
      <nav
        className={cn(
          'fixed inset-y-0 left-0 z-10 flex w-64 flex-col gap-0.5 overflow-auto border-r border-line bg-panel p-3 transition-transform md:static md:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center gap-2.5 px-2.5 pt-1 pb-4 font-semibold">
          <i className="block size-4.5 rounded-full bg-acc" />
          APDS
        </div>
        {NAV.map(({ to, label, Icon }) => (
          <Link
            key={to}
            to={to}
            className="flex items-center gap-2.5 rounded-apds-sm px-2.5 py-2 text-fg no-underline transition-colors hover:bg-fg/10 data-[status=active]:bg-acc/20 data-[status=active]:text-acc"
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </Link>
        ))}
        <a
          href="/design/demo/"
          className="flex items-center gap-2.5 rounded-apds-sm px-2.5 py-2 text-fg no-underline transition-colors hover:bg-fg/10"
        >
          <ExternalLink className="size-4" aria-hidden />
          Demo
        </a>
        <div className="mt-auto flex items-center gap-1.5 px-1.5 pt-3">
          <ThemeToggle />
          <span className="flex items-center gap-1.5 text-xs text-mute">
            <Search className="size-3.5" aria-hidden />
            Ctrl+K
          </span>
        </div>
      </nav>
      <main className="min-w-0 flex-1 overflow-auto px-[clamp(20px,5vw,72px)] pt-16 pb-10 md:pt-10">
        <div className="mx-auto max-w-3xl">
          <Outlet />
        </div>
      </main>
      <CommandPalette commands={commands} placeholder="Go to a page" />
    </div>
  );
}
