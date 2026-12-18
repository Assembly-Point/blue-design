/**
 * MiniUnityDemo.tsx: the row simulator (Mini Unity), a small editor with a 3D bush row, a hierarchy and an inspector.
 *
 * Where it lives: apps/site/src/demo, route /demo/mini-unity (registered in demo/routes.tsx).
 * What it does: a row of bushes, ripening berries and two bees sit in a 3D view. Run starts the physics
 * (berries drop, bees bounce), and Stop puts every object back where it was before (like Unity: changes made
 * while playing are dropped). A click in the view or a row in the hierarchy selects an object, and the
 * inspector edits it. The three panes are resizable with SplitPane and stack on a phone.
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
import { Bug, Grape, Layers, type LucideIcon, Play, Sprout, Square } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Ds } from '../farm/xray';
import {
  applyInspectorChange,
  createDemoScene,
  inspectorSections,
  inspectorValues,
  type SceneKind,
  type SceneObject,
} from './miniUnityScene';
import { usePlayGameT } from './playGame.i18n';

/** A key of the catalog, so a typo in a label key fails the typecheck. */
type PlayKey = Parameters<ReturnType<typeof usePlayGameT>>[0];

interface Sim {
  live: SceneObject[];
  /** The scene as it was before Play, restored by Stop. Null while editing. */
  edit: SceneObject[] | null;
}

const FIELD_LABEL: Record<string, PlayKey> = {
  'section.general': 'Play.Unity.Section.General',
  'section.transform': 'Play.Unity.Section.Transform',
  'section.physics': 'Play.Unity.Section.Physics',
  name: 'Play.Unity.Field.Name',
  color: 'Play.Unity.Field.Color',
  px: 'Play.Unity.Field.Px',
  py: 'Play.Unity.Field.Py',
  pz: 'Play.Unity.Field.Pz',
  sx: 'Play.Unity.Field.Sx',
  sy: 'Play.Unity.Field.Sy',
  sz: 'Play.Unity.Field.Sz',
  mass: 'Play.Unity.Field.Mass',
  bounce: 'Play.Unity.Field.Bounce',
};

const KIND_ICON: Record<SceneKind, LucideIcon> = {
  ground: Layers,
  bush: Sprout,
  berry: Grape,
  bee: Bug,
};

const KIND_TAG: Record<SceneKind, PlayKey> = {
  ground: 'Play.Unity.Tag.Ground',
  bush: 'Play.Unity.Tag.Bush',
  berry: 'Play.Unity.Tag.Berry',
  bee: 'Play.Unity.Tag.Bee',
};

export default function MiniUnityDemo() {
  const t = usePlayGameT();
  const [sim] = useState<Sim>(() => ({
    live: createDemoScene({
      floor: t('Play.Unity.Object.Floor'),
      bed: t('Play.Unity.Object.Bed'),
      bush: (n) => t('Play.Unity.Object.Bush', { n }),
      berry: (n) => t('Play.Unity.Object.Berry', { n }),
      bee: (n) => t('Play.Unity.Object.Bee', { n }),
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

  const label = (key: string) => t(FIELD_LABEL[key] ?? 'Play.Unity.Field.Name');
  const selected = sim.live.find((o) => o.id === selectedId) ?? null;
  const rows: HierarchyRow[] = sim.live.map((o) => ({
    id: o.id,
    label: o.name,
    icon: KIND_ICON[o.kind],
    tone: o.color,
    meta: t(KIND_TAG[o.kind]),
  }));
  const colors = Object.fromEntries(sim.live.map((o) => [o.id, o.color]));

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="m-0 mr-auto text-xl font-semibold">{t('Play.Unity.Title')}</h1>
        <span
          role="status"
          className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-xs text-mute"
        >
          <span
            aria-hidden
            className={playing ? 'size-2 rounded-full bg-acc' : 'size-2 rounded-full bg-mute'}
          />
          {playing ? t('Play.Unity.Status.Playing') : t('Play.Unity.Status.Editing')}
        </span>
        {playing ? (
          <Button variant="secondary" icon={<Square size={16} />} onClick={stop}>
            {t('Play.Unity.Stop.Action')}
          </Button>
        ) : (
          <Button variant="primary" icon={<Play size={16} />} onClick={play}>
            {t('Play.Unity.Play.Action')}
          </Button>
        )}
      </div>

      <div className="overflow-x-clip rounded-blue-design border border-line bg-bg p-3 md:h-[min(74vh,720px)] md:min-h-[520px]">
        <SplitPane
          id="mini-unity-outer"
          className="h-full md:grid-rows-[minmax(0,1fr)]"
          defaultSize={30}
          min={18}
          max={42}
          start={
            <Ds name="Hierarchy" className="h-[34vh] md:h-full md:min-h-0">
              <Hierarchy items={rows} selectedId={selectedId} onSelect={setSelectedId} />
            </Ds>
          }
          end={
            <SplitPane
              id="mini-unity-inner"
              className="h-full md:grid-rows-[minmax(0,1fr)]"
              defaultSize={70}
              min={45}
              max={82}
              start={
                <Ds name="Scene" className="relative h-[52vh] min-h-[320px] md:h-full md:min-h-0">
                  <Scene
                    className="absolute inset-0"
                    camera={{ position: [10, 7.5, 12], fov: 40 }}
                    label={t('Play.Unity.Scene.Label')}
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
                </Ds>
              }
              end={
                <Ds name="Inspector" className="min-h-[280px] md:h-full md:min-h-0">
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
                </Ds>
              }
            />
          }
        />
      </div>
    </div>
  );
}
