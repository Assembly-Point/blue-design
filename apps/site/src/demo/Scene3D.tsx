import { useThreeT, variants } from '@blue-design/three';
import { Box } from 'lucide-react';
import { useState } from 'react';
import { Ds } from '../farm/xray';

const initial = () => new URLSearchParams(window.location.search).get('v');

/** The 3D page: every blueberry 3D variant on the lighting, shadow, AO and quality rig of the design system. */
export default function Scene3D() {
  const t = useThreeT();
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
      <h1 className="m-0 text-xl font-semibold">{t('Three.Page.Title')}</h1>
      <div className="flex flex-wrap gap-2">
        {variants.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={v.id === id}
            onClick={() => pick(v.id)}
            className={`inline-flex items-center gap-1.5 rounded-blue-design border px-3 py-1 text-sm ${
              v.id === id
                ? 'border-acc-solid bg-acc-solid text-acc-fg'
                : 'border-line bg-panel text-fg'
            }`}
          >
            <Box size={14} aria-hidden />
            {t(v.nameKey)}
          </button>
        ))}
      </div>
      {current && (
        <>
          <p className="m-0 text-sm text-mute">{t(current.noteKey)}</p>
          <Ds name={current.component}>
            <div key={current.id}>{current.render()}</div>
          </Ds>
        </>
      )}
    </div>
  );
}
