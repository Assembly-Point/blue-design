import { useRoadmap } from './data';
import { STATUS_COLOR } from './pages';

const LABELS = { doing: 'In progress', next: 'Next', later: 'Later', done: 'Done' } as const;

export function Roadmap() {
  const { data, isPending, isError } = useRoadmap();
  return (
    <>
      <h1 className="m-0 mb-1.5 text-4xl font-bold tracking-tight">Roadmap</h1>
      <p className="m-0 mb-7 text-[17px] text-mute">
        {data ? `Updated ${data.updated}` : isError ? 'Could not load the roadmap.' : 'Loading'}
      </p>
      {isPending && <p className="text-mute">Loading</p>}
      {data && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] items-start gap-3.5">
          {(Object.keys(LABELS) as Array<keyof typeof LABELS>).map((s) => (
            <section key={s}>
              <h2 className={`mt-0 mb-2.5 text-xl font-semibold ${STATUS_COLOR[s]}`}>
                {LABELS[s]}
              </h2>
              {data.items
                .filter((i) => i.s === s)
                .map((i) => (
                  <div
                    key={i.t}
                    className="mb-2 rounded-lg border border-line bg-panel px-3 py-2.5 text-sm"
                  >
                    {i.t}
                    {i.src && <span className="mt-0.5 block text-xs text-mute">{i.src}</span>}
                  </div>
                ))}
            </section>
          ))}
        </div>
      )}
    </>
  );
}
