import { Button } from '@apds/ui';
import { Link } from '@tanstack/react-router';
import { Compass, ListChecks, Shapes } from 'lucide-react';

export function NotFound() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Compass className="size-10 text-acc" aria-hidden />
      <h1 className="m-0 text-3xl font-bold">This demo page does not exist</h1>
      <div className="flex gap-2">
        <Link to="/" className="no-underline">
          <Button variant="primary" icon={<Shapes className="size-4" />}>
            Components
          </Button>
        </Link>
        <Link to="/sync" className="no-underline">
          <Button icon={<ListChecks className="size-4" />}>Offline list</Button>
        </Link>
      </div>
    </div>
  );
}
