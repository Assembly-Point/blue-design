/**
 * FarmNotifications.tsx: the notification buttons of the demo front page, with farm news.
 *
 * Where it lives: apps/site/src/demo, the Notifications section of the Showcase.
 * What it does: one button per level (a forecast, a batch approved by Biscuit, a frost warning, a pump
 * down), a notification with an Open action, a burst of five crates loaded, and a persistent error. They
 * all land in the bell as well as the toast stack.
 * Gotcha: source ids ("Showcase", "Reports", "Sync") are data, not text, so they stay in English.
 */
import { announce, type Level, toasts } from '@blue-design/feedback';
import { Button } from '@blue-design/ui';
import { Bell, ExternalLink, Layers } from 'lucide-react';
import { Ds } from '../farm/xray';
import { useShowcaseT } from './catalog.showcase';

const LEVELS: Level[] = ['info', 'success', 'warning', 'error'];

export function FarmNotifications() {
  const t = useShowcaseT();
  return (
    <Ds name="Toast" className="flex flex-wrap items-start gap-3">
      {LEVELS.map((level) => (
        <Button
          key={level}
          icon={<Bell className="size-4" />}
          onClick={() =>
            announce({
              level,
              title: t('Demo.Showcase.Notifications.Level.Title', { level }),
              body: t('Demo.Showcase.Notifications.Level.Body'),
              source: 'Showcase',
              persistent: level === 'error',
            })
          }
        >
          {t('Demo.Showcase.Notifications.Level.Action', { level })}
        </Button>
      ))}
      <Button
        icon={<ExternalLink className="size-4" />}
        onClick={() =>
          announce({
            title: t('Demo.Showcase.Notifications.Report.Title'),
            source: 'Reports',
            onOpen: () =>
              toasts.show({ title: t('Demo.Showcase.Notifications.ReportOpened.Title') }),
          })
        }
      >
        {t('Demo.Showcase.Notifications.WithOpen.Action')}
      </Button>
      <Button
        icon={<Layers className="size-4" />}
        onClick={() => {
          for (let i = 1; i <= 5; i++)
            announce({
              level: (['info', 'success', 'warning'] as Level[])[i % 3],
              title: t('Demo.Showcase.Notifications.Burst.Title', { n: i }),
              source: 'Showcase',
            });
        }}
      >
        {t('Demo.Showcase.Notifications.Burst.Action')}
      </Button>
      <Button
        icon={<Bell className="size-4" />}
        onClick={() =>
          announce({
            level: 'error',
            title: t('Demo.Showcase.Notifications.SyncFailed.Title'),
            body: t('Demo.Showcase.Notifications.SyncFailed.Body'),
            persistent: true,
            source: 'Sync',
          })
        }
      >
        {t('Demo.Showcase.Notifications.Persistent.Action')}
      </Button>
    </Ds>
  );
}
