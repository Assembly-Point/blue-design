/**
 * ShellBadgesDemo.tsx: the phone bottom bar with farm badges, in a 390 px frame.
 *
 * Where it lives: apps/site/src/demo, route /demo/shell.
 * What it does: five tabs (fields, harvest, pies, tasks, buyers) with a count, an alert (frost tonight)
 * and a dot. The frame shows the list that belongs to the active tab, from the farm data, so the bar is
 * checked with real content. The bar is hidden from 768 px up in the shell, so the frame re-shows it.
 * Gotcha: rows are derived from farm/domain.ts and never retyped; the badge counts are demo numbers.
 */
import { useLocale } from '@blue-design/i18n';
import { MobileNav, type NavItem } from '@blue-design/shell';
import { Alert } from '@blue-design/ui';
import { CookingPot, Grape, ListChecks, Mail, Sprout } from 'lucide-react';
import { useState } from 'react';
import { BUYERS, FIELDS, L, PIES, TASKS } from '../farm/domain';
import { Ds } from '../farm/xray';
import { usePlayFlowT } from './playFlow.i18n';

type Tab = 'fields' | 'harvest' | 'pies' | 'tasks' | 'buyers';

interface Row {
  id: string;
  title: string;
  meta: string;
}

export function ShellBadgesDemo() {
  const t = usePlayFlowT();
  const { locale } = useLocale();
  const [active, setActive] = useState<Tab>('fields');

  const num = (n: number) => n.toLocaleString(locale === 'fr' ? 'fr-CA' : 'en-CA');

  const rowsFor = (tab: Tab): Row[] => {
    switch (tab) {
      case 'fields':
        return FIELDS.map((f) => ({
          id: f.id,
          title: f.name,
          meta: t('Flow.Shell.Meta.Fields', { n: num(f.bushes) }),
        }));
      case 'harvest':
        return FIELDS.filter((f) => f.status === 'harvesting').map((f) => ({
          id: f.id,
          title: f.name,
          meta: t('Flow.Shell.Meta.Harvest', { ha: f.hectares }),
        }));
      case 'pies':
        return PIES.map((p) => ({
          id: p.id,
          title: L(p.name, locale),
          meta: t('Flow.Shell.Meta.Pies', { n: num(p.baked) }),
        }));
      case 'tasks':
        return TASKS.filter((task) => task.stage === 'doing').map((task) => ({
          id: task.id,
          title: L(task.title, locale),
          meta: t('Flow.Shell.Meta.Tasks', { n: task.days }),
        }));
      case 'buyers':
        return BUYERS.map((b) => ({
          id: b.id,
          title: b.name,
          meta: t('Flow.Shell.Meta.Buyers', { n: num(b.kgPerWeek) }),
        }));
    }
  };

  const items: NavItem[] = [
    {
      id: 'fields',
      label: t('Flow.Shell.Nav.Fields'),
      icon: <Sprout size={20} />,
      pinned: true,
      badge: { count: 2 },
    },
    {
      id: 'harvest',
      label: t('Flow.Shell.Nav.Harvest'),
      icon: <Grape size={20} />,
      pinned: true,
      badge: { count: 12 },
    },
    {
      id: 'pies',
      label: t('Flow.Shell.Nav.Pies'),
      icon: <CookingPot size={20} />,
      pinned: true,
      badge: { count: 120 },
    },
    {
      id: 'tasks',
      label: t('Flow.Shell.Nav.Tasks'),
      icon: <ListChecks size={20} />,
      pinned: true,
      badge: { count: 2, alert: true },
    },
    {
      id: 'buyers',
      label: t('Flow.Shell.Nav.Buyers'),
      icon: <Mail size={20} />,
      badge: { dot: true },
    },
  ];
  const rows = rowsFor(active);
  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <h1 className="m-0 text-3xl font-bold">{t('Flow.Shell.Title')}</h1>
      <div className="relative mx-auto h-[520px] w-[390px] max-w-full overflow-hidden rounded-blue-design border border-line [transform:translateZ(0)] [&_.aps-mnav]:!flex">
        <div className="flex h-[calc(100%-64px)] flex-col gap-3 overflow-y-auto p-4">
          {active === 'tasks' && (
            <Alert tone="warning" title={t('Flow.Shell.Frost')}>
              {L(
                TASKS.find((task) => task.id === 't10')?.title ??
                  TASKS[0]?.title ?? { fr: '', en: '' },
                locale,
              )}
            </Alert>
          )}
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {rows.map((row) => (
              <li
                key={row.id}
                className="flex items-baseline justify-between gap-3 rounded-blue-design-sm border border-line px-3 py-2 text-sm"
              >
                <span className="min-w-0">{row.title}</span>
                <span className="shrink-0 text-xs text-mute">{row.meta}</span>
              </li>
            ))}
          </ul>
        </div>
        <Ds name="MobileNav">
          <MobileNav items={items} active={active} onSelect={(id) => setActive(id as Tab)} />
        </Ds>
      </div>
    </div>
  );
}
