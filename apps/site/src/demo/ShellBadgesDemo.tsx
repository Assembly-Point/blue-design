import { MobileNav, type NavItem } from '@blue-design/shell';
import { Bot, FileText, FolderKanban, Home, ListChecks } from 'lucide-react';
import { useState } from 'react';
import { useSiteT } from '../i18n';

/**
 * The phone bottom bar with count badges, a dot and an alert, shown in a 390 px frame so the
 * phone layout can be checked at any window width. The bar is hidden from 768 px up in the shell,
 * so the frame re-shows it there.
 */
export function ShellBadgesDemo() {
  const t = useSiteT();
  const [active, setActive] = useState('home');
  const items: NavItem[] = [
    {
      id: 'home',
      label: t('Site.Demo.Shell.Nav.Home.Label'),
      icon: <Home size={20} />,
      pinned: true,
      badge: { count: 3 },
    },
    {
      id: 'agents',
      label: t('Site.Demo.Shell.Nav.Agents.Label'),
      icon: <Bot size={20} />,
      pinned: true,
      badge: { count: 12 },
    },
    {
      id: 'projects',
      label: t('Site.Demo.Shell.Nav.Projects.Label'),
      icon: <FolderKanban size={20} />,
      pinned: true,
      badge: { count: 120 },
    },
    {
      id: 'tasks',
      label: t('Site.Demo.Shell.Nav.Tasks.Label'),
      icon: <ListChecks size={20} />,
      pinned: true,
      badge: { count: 2, alert: true },
    },
    {
      id: 'docs',
      label: t('Site.Demo.Shell.Nav.Docs.Label'),
      icon: <FileText size={20} />,
      badge: { dot: true },
    },
  ];
  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <h1 className="m-0 text-3xl font-bold">{t('Site.Demo.Page.Shell.Title')}</h1>
      <p className="m-0 text-sm text-mute">{t('Site.Demo.Shell.Intro')}</p>
      <div className="relative mx-auto h-[460px] w-[390px] max-w-full overflow-hidden rounded-blue-design border border-line [transform:translateZ(0)] [&_.aps-mnav]:!flex">
        <div className="p-4 text-sm text-mute">{t('Site.Demo.Shell.Body')}</div>
        <MobileNav items={items} active={active} onSelect={setActive} />
      </div>
    </div>
  );
}
