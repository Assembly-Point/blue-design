/**
 * Scene3D.tsx: the full 3D gallery page at /design/demo/3d, one scene per @apds/three variant.
 *
 * Where it lives: apps/demo/src, a lazy route in router.tsx. It is the big sibling of Spinner3D,
 * which is a single preview inside the Showcase.
 * Problem: each 3D variant must look right with the shared lighting, shadows, ambient occlusion
 * and quality tiers. Reviewers need to pick a variant and see it at full size.
 * What it does: lists every variant from @apds/three as a button and renders the chosen one in a
 * Scene. The choice is saved in the URL (?v=...), so a link opens the same variant.
 * Gotcha: an unknown ?v= value falls back to the first variant instead of showing an error.
 */
import { variants } from '@apds/three';
import { useState } from 'react';

const initial = () => new URLSearchParams(window.location.search).get('v');

/** The 3D page: every @apds/three variant on the new lighting, shadow, AO and quality rig. */
export default function Scene3D() {
  const [id, setId] = useState(() => {
    const v = initial();
    return variants.some((x) => x.id === v) ? (v as string) : (variants[0]?.id ?? '');
  });
  const current = variants.find((v) => v.id === id) ?? variants[0];
  const pick = (next: string) => {
    setId(next);
    const url = new URL(window.location.href);
    url.searchParams.set('v', next);
    window.history.replaceState(null, '', url);
  };
  return (
    <div className="grid gap-4">
      <h1 className="m-0 text-xl font-semibold">3D</h1>
      <div className="flex flex-wrap gap-2">
        {variants.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={v.id === id}
            onClick={() => pick(v.id)}
            className={`rounded-apds border px-3 py-1 text-sm ${
              v.id === id ? 'border-acc-solid bg-acc-solid text-acc-fg' : 'border-line bg-panel text-fg'
            }`}
          >
            {v.component} · {v.name}
          </button>
        ))}
      </div>
      {current && (
        <>
          <p className="m-0 text-sm text-mute">{current.note}</p>
          <div key={current.id}>{current.render()}</div>
        </>
      )}
    </div>
  );
}
