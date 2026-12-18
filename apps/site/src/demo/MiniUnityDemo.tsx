/**
 * MiniUnityDemo.tsx: the Mini Unity page, a small editor with a 3D scene, a hierarchy and an inspector.
 *
 * Where it lives: apps/site/src/demo, route /demo/mini-unity (registered in demo/routes.tsx).
 * What it does: the objects sit in a 3D view. Play starts the physics, and Stop puts every object back
 * where it was before Play (like Unity: changes made while playing are dropped). A click in the view
 * or a row in the hierarchy selects an object, and the inspector edits it. The three panes are
 * resizable with SplitPane and stack on a phone.
 * Gotcha: the simulation mutates its own copy of the scene (`sim.live`). `sim.edit` keeps the copy from
 * before Play, and Stop restores it. The 3D view reads positions each frame; the React tree only
 * refreshes ten times a second while playing, to keep the inspector values current.
 */
import { Hierarchy, type HierarchyRow, Inspector } from '@blue-design/data';
import {
  clonePhysicsBodies,
  PhysicsBodies,
  PickerProvider,
  Scene,
  useDisplayLayers,
} from '@blue-design/three';
import { Button, SplitPane } from '@blue-design/ui';
import { OrbitControls } from '@react-three/drei';
import { Box, Layers, Play, Square } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSiteT } from '../i18n';
import {
  applyInspectorChange,
  createDemoScene,
  inspectorSections,
  inspectorValues,
  isStaticObject,
  type SceneObject,
} from './miniUnityScene';

/** A key of the site catalog, so a typo in a label key fails the typecheck. */
type SiteMessageKey = Parameters<ReturnType<typeof useSiteT>>[0];

interface Sim {
  live: SceneObject[];
  /** The scene as it was before Play, restored by Stop. Null while editing. */
  edit: SceneObject[] | null;
}

const FIELD_LABEL: Record<string, SiteMessageKey> = {
  'section.general': 'Site.MiniUnity.Section.General',
  'section.transform': 'Site.MiniUnity.Section.Transform',
  'section.physics': 'Site.MiniUnity.Section.Physics',
  name: 'Site.MiniUnity.Field.Name',
  color: 'Site.MiniUnity.Field.Color',
  px: 'Site.MiniUnity.Field.Px',
  py: 'Site.MiniUnity.Field.Py',
  pz: 'Site.MiniUnity.Field.Pz',
  sx: 'Site.MiniUnity.Field.Sx',
  sy: 'Site.MiniUnity.Field.Sy',
  sz: 'Site.MiniUnity.Field.Sz',
  mass: 'Site.MiniUnity.Field.Mass',
  bounce: 'Site.MiniUnity.Field.Bounce',
};

export default function MiniUnityDemo() {
  const t = useSiteT();
  const [sim] = useState<Sim>(() => ({
    live: createDemoScene({
      floor: t('Site.MiniUnity.Object.Floor'),
      platform: t('Site.MiniUnity.Object.Platform'),
      crate: (n) => t('Site.MiniUnity.Object.Crate', { n }),
    }),
    edit: null,
  }));
  const [playing, setPlaying] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [layers, , setLayers] = useDisplayLayers();
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  // The 3D view moves on its own; the inspector values only need a refresh a few times a second.
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setTick((n) => n + 1), 100);
    return () => window.clearInterval(id);
  }, [playing]);

  const play = () => {
    sim.edit = clonePhysicsBodies(sim.live);
    setPlaying(true);
  };
  const stop = () => {
    if (sim.edit) sim.live = clonePhysicsBodies(sim.edit);
    sim.edit = null;
    setPlaying(false);
    refresh();
  };

  const label = (key: string) => t(FIELD_LABEL[key] ?? 'Site.MiniUnity.Field.Name');
  const selected = sim.live.find((o) => o.id === selectedId) ?? null;
  const rows: HierarchyRow[] = sim.live.map((o) => ({
    id: o.id,
    label: o.name,
    icon: isStaticObject(o) ? Layers : Box,
    tone: o.color,
    meta: isStaticObject(o) ? t('Site.MiniUnity.Tag.Static') : t('Site.MiniUnity.Tag.Dynamic'),
  }));
  const colors = Object.fromEntries(sim.live.map((o) => [o.id, o.color]));

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="m-0 mr-auto text-xl font-semibold">{t('Site.Demo.Page.MiniUnity.Title')}</h1>
        <span
          role="status"
          className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-xs text-mute"
        >
          <span
            aria-hidden
            className={playing ? 'size-2 rounded-full bg-acc' : 'size-2 rounded-full bg-mute'}
          />
          {playing ? t('Site.MiniUnity.Status.Playing') : t('Site.MiniUnity.Status.Editing')}
        </span>
        {playing ? (
          <Button variant="secondary" icon={<Square size={16} />} onClick={stop}>
            {t('Site.MiniUnity.Stop.Action')}
          </Button>
        ) : (
          <Button variant="primary" icon={<Play size={16} />} onClick={play}>
            {t('Site.MiniUnity.Play.Action')}
          </Button>
        )}
      </div>

      <div className="h-[min(74vh,720px)] min-h-[520px] overflow-hidden rounded-blue-design border border-line bg-bg">
        <SplitPane
          id="mini-unity-outer"
          className="h-full"
          defaultSize={30}
          min={18}
          max={42}
          start={
            <div className="h-[34vh] md:h-full">
              <Hierarchy items={rows} selectedId={selectedId} onSelect={setSelectedId} />
            </div>
          }
          end={
            <SplitPane
              id="mini-unity-inner"
              className="h-full"
              defaultSize={70}
              min={45}
              max={82}
              start={
                <div className="relative h-full min-h-[360px]">
                  <Scene
                    className="absolute inset-0"
                    camera={{ position: [10, 7.5, 12], fov: 40 }}
                    label={t('Site.MiniUnity.Scene.Label')}
                    displayLayers
                    layers={layers}
                    onLayersChange={setLayers}
                  >
                    <PickerProvider selected={selectedId} onChange={setSelectedId}>
                      <PhysicsBodies
                        bodies={sim.live}
                        playing={playing}
                        colors={colors}
                        backdropIds={['floor']}
                        selectedId={selectedId}
                      />
                    </PickerProvider>
                    <OrbitControls makeDefault />
                  </Scene>
                </div>
              }
              end={
                <Inspector
                  key={selected?.id ?? 'none'}
                  sections={selected ? inspectorSections(label) : []}
                  values={selected ? inspectorValues(selected) : {}}
                  onChange={(_section, key, value) => {
                    if (!selected) return;
                    applyInspectorChange(selected, key, value);
                    refresh();
                  }}
                />
              }
            />
          }
        />
      </div>
    </div>
  );
}
