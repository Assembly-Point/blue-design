import { Button } from '@apds/ui';
import { Link } from '@tanstack/react-router';
import { Compass, ListChecks, Shapes } from 'lucide-react';
import { useShowcaseT } from './catalog.showcase';

export function NotFound() {
  const t = useShowcaseT();
  return (
    <div className="flex flex-col items-start gap-4">
      <Compass className="size-10 text-acc" aria-hidden />
      <h1 className="m-0 text-3xl font-bold">{t('Demo.NotFound.Title')}</h1>
      <div className="flex gap-2">
        <Link to="/" className="no-underline">
          <Button variant="primary" icon={<Shapes className="size-4" />}>
            {t('Demo.NotFound.Components.Action')}
          </Button>
        </Link>
        <Link to="/sync" className="no-underline">
          <Button icon={<ListChecks className="size-4" />}>
            {t('Demo.NotFound.OfflineList.Action')}
          </Button>
        </Link>
      </div>
    </div>
  );
}
