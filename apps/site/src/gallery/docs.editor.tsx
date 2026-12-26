/**
 * docs.editor.tsx: documentation and live demos of the editor pieces ported from Card Studio.
 *
 * Where it lives: apps/site/src/gallery. Collected by registry.ts.
 * What it does: the field layout editor (rail, options, canvas, view cube, layers, inspector, status
 * bar together), then each piece alone: ToolRail, ScrubField, StatusBar, DragReadout, ViewCube.
 */
import { Tree, type TreeNode } from '@blue-design/data';
import { ViewCube } from '@blue-design/three';
import {
  DragReadout,
  type RailItem,
  ScrubField,
  StatusBar,
  ToolOptionsBar,
  ToolRail,
} from '@blue-design/ui';
import { Circle, Image, MousePointer2, Sprout, Square, Star, Triangle } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { Euler, Quaternion, type Vector3 } from 'three';
import { doc } from './types';
import { useTx } from './useTx';

function useRailItems(): RailItem<ReactNode>[] {
  const x = useTx();
  return [
    { id: 'select', label: x('Sélection', 'Select'), icon: <MousePointer2 />, shortcut: 'V' },
    { id: 'sep', separator: true },
    {
      id: 'beds',
      label: x('Planches', 'Beds'),
      tools: [
        {
          id: 'rectangle',
          label: x('Rectangle', 'Rectangle'),
          icon: <Square />,
          shortcut: 'R',
        },
        { id: 'round', label: x('Rond', 'Round'), icon: <Circle /> },
      ],
    },
    {
      id: 'marks',
      label: x('Repères', 'Markers'),
      tools: [
        { id: 'star', label: x('Étoile', 'Star'), icon: <Star /> },
        { id: 'triangle', label: x('Triangle', 'Triangle'), icon: <Triangle /> },
      ],
    },
    { id: 'picture', label: x('Image', 'Picture'), icon: <Image /> },
  ];
}

/** The starting three-quarter view of the demo camera. */
const ISO = new Quaternion().setFromEuler(new Euler(-0.5, 0.7, 0, 'YXZ'));

function useCamera() {
  const [quaternion, setQuaternion] = useState(ISO.toArray() as [number, number, number, number]);
  /** Looks at the field from the clicked zone, as a viewport would. */
  const snap = (direction: Vector3) => {
    const yaw = Math.atan2(direction.x, direction.z);
    const pitch = -Math.asin(Math.max(-1, Math.min(1, direction.y)));
    const next = new Quaternion().setFromEuler(new Euler(pitch, yaw, 0, 'YXZ'));
    setQuaternion(next.toArray() as [number, number, number, number]);
  };
  return { quaternion, snap };
}

function EditorDemo() {
  const x = useTx();
  const items = useRailItems();
  const camera = useCamera();
  const [tool, setTool] = useState('select');
  const [perspective, setPerspective] = useState(true);
  const [angle, setAngle] = useState(90);
  const [width, setWidth] = useState(120);
  const [dragging, setDragging] = useState(false);
  const [selected, setSelected] = useState<string | null>('row-1');
  const [nodes, setNodes] = useState<TreeNode[]>(() => [
    {
      id: 'field',
      parentId: null,
      label: x('Champ nord', 'North field'),
      icon: <Sprout className="size-4" />,
    },
    { id: 'row-1', parentId: 'field', label: x('Rang 1', 'Row 1') },
    { id: 'row-2', parentId: 'field', label: x('Rang 2', 'Row 2') },
  ]);
  return (
    <div className="overflow-hidden rounded-blue-design border border-line bg-bg">
      <div className="grid min-h-96 grid-cols-[1fr_16rem] max-md:grid-cols-1">
        <div className="relative min-h-80">
          <ToolRail
            items={items}
            activeId={tool}
            onSelect={setTool}
            className="absolute top-3 bottom-3 left-3 z-10"
          />
          <ToolOptionsBar label={x('Options', 'Options')} className="absolute top-3 left-16">
            <span className="text-mute">{x('Outil', 'Tool')}</span>
            <strong>{tool}</strong>
          </ToolOptionsBar>
          <ViewCube
            quaternion={camera.quaternion}
            onSnap={camera.snap}
            perspective={perspective}
            onPerspectiveChange={setPerspective}
            className="absolute! top-14 right-3 z-10 max-md:top-auto max-md:bottom-16"
          />
          {/* The "model": a card standing at the chosen angle. */}
          <div className="grid h-full place-items-center p-16 [perspective:600px]">
            <div
              className="h-28 rounded-blue-design-sm border border-line bg-acc/15"
              style={{ width, transform: `rotateX(${90 - angle}deg)` }}
            />
          </div>
          <DragReadout
            value={dragging ? angle : null}
            className="absolute bottom-4 left-1/2 -translate-x-1/2"
          />
        </div>
        <div className="grid content-start gap-3 border-l border-line bg-panel p-3 max-md:border-t max-md:border-l-0">
          <Tree
            variant="layers"
            nodes={nodes}
            onChange={setNodes}
            selectedId={selected}
            onSelect={setSelected}
            onRename={(id, label) =>
              setNodes((list) => list.map((node) => (node.id === id ? { ...node, label } : node)))
            }
          />
          <div
            onPointerDown={() => setDragging(true)}
            onPointerUp={() => setDragging(false)}
            onPointerCancel={() => setDragging(false)}
            className="grid gap-3"
          >
            <ScrubField
              label={x('Angle', 'Angle')}
              value={angle}
              onChange={setAngle}
              min={0}
              max={180}
              unit="°"
              defaultValue={90}
            />
            <ScrubField
              label={x('Largeur', 'Width')}
              value={width}
              onChange={setWidth}
              min={40}
              max={220}
              unit="cm"
              defaultValue={120}
            />
          </div>
        </div>
      </div>
      <StatusBar
        label={x('État', 'Status')}
        items={[
          { id: 'valid', tone: 'ok', content: x('Plan valide', 'Plan is valid') },
          { id: 'size', hideBelow: 'wide', content: `${width} × 80 cm` },
          {
            id: 'selection',
            hideBelow: 'wide',
            content: selected ?? x('Rien de choisi', 'Nothing selected'),
          },
          { id: 'saved', content: x('Enregistré', 'Saved') },
          { id: 'angle', pushRight: true, content: `${angle}°` },
        ]}
      />
    </div>
  );
}

function ToolRailDemo() {
  const x = useTx();
  const items = useRailItems();
  const [tool, setTool] = useState('select');
  return (
    <div className="flex min-h-64 items-start gap-4">
      <ToolRail items={items} activeId={tool} onSelect={setTool} />
      <ToolOptionsBar label={x('Options', 'Options')}>
        <span className="text-mute">{x('Outil actif', 'Active tool')}</span>
        <strong>{tool}</strong>
      </ToolOptionsBar>
    </div>
  );
}

function ScrubDemo() {
  const x = useTx();
  const [spacing, setSpacing] = useState(45);
  return (
    <ScrubField
      label={x('Espacement des plants', 'Plant spacing')}
      value={spacing}
      onChange={setSpacing}
      min={10}
      max={120}
      unit="cm"
      defaultValue={45}
      className="max-w-sm"
    />
  );
}

function StatusBarDemo() {
  const x = useTx();
  const [checks, setChecks] = useState(0);
  return (
    <StatusBar
      label={x('État', 'Status')}
      items={[
        {
          id: 'valid',
          tone: 'warn',
          content: x(`2 rangs à vérifier (${checks})`, `2 rows to check (${checks})`),
          onClick: () => setChecks(checks + 1),
        },
        { id: 'saved', content: x('Enregistré', 'Saved'), pushRight: true },
      ]}
    />
  );
}

function ReadoutDemo() {
  return <DragReadout value={72.5} decimals={1} />;
}

function ViewCubeDemo() {
  const camera = useCamera();
  const [perspective, setPerspective] = useState(true);
  return (
    <div className="grid h-40 place-items-center">
      <ViewCube
        quaternion={camera.quaternion}
        onSnap={camera.snap}
        perspective={perspective}
        onPerspectiveChange={setPerspective}
      />
    </div>
  );
}

const app = '/components';

export const EDITOR_DOCS = [
  doc({
    name: 'EditorLayout',
    group: 'ui',
    wide: true,
    what: {
      fr: 'La page de conception au complet : palette d’outils, options, cube de vue, calques, inspecteur et barre d’état.',
      en: 'The whole design page: tool rail, options, view cube, layers, inspector and status bar.',
    },
    use: {
      fr: 'Comme modèle pour un éditeur. La fenêtre de travail prend la place, le reste reste discret.',
      en: 'As the pattern for an editor. The viewport gets the room, the chrome stays quiet.',
    },
    props: [],
    app,
    where: { fr: 'Le plan d’un champ.', en: 'The plan of a field.' },
    Demo: EditorDemo,
  }),
  doc({
    name: 'ToolRail',
    group: 'ui',
    aliases: ['ToolOptionsBar'],
    what: {
      fr: 'La palette d’outils verticale, avec des groupes qui retiennent le dernier outil.',
      en: 'The vertical tool palette, with groups that remember the last tool used.',
    },
    use: {
      fr: 'Sur le bord gauche d’un canevas. Pour quelques actions seulement, des boutons suffisent.',
      en: 'On the left edge of a canvas. For a few actions only, plain buttons are enough.',
    },
    props: [
      ['items', 'RailItem[]'],
      ['activeId', 'string'],
      ['onSelect', '(id) => void'],
      ['footer', 'ReactNode', 'none'],
    ],
    app,
    where: { fr: 'Les outils du plan de culture.', en: 'The tools of the planting plan.' },
    Demo: ToolRailDemo,
  }),
  doc({
    name: 'ScrubField',
    group: 'ui',
    what: {
      fr: 'Un champ numérique d’inspecteur : glisser l’étiquette, le curseur ou taper.',
      en: 'An inspector number field: drag the label, the slider, or type.',
    },
    use: {
      fr: 'Dans un panneau de propriétés. Pour un réglage simple, Slider suffit.',
      en: 'In a property panel. For a simple setting, use Slider.',
    },
    props: [
      ['value', 'number'],
      ['min, max', 'number'],
      ['step', 'number', '1'],
      ['unit', 'string', 'none'],
      ['defaultValue', 'number', 'none'],
    ],
    states: ['disabled'],
    app,
    where: { fr: 'L’espacement d’un rang.', en: 'The spacing of a row.' },
    Demo: ScrubDemo,
  }),
  doc({
    name: 'StatusBar',
    group: 'ui',
    what: {
      fr: 'La barre d’état au bas d’un éditeur, faite de pastilles.',
      en: 'The status bar at the bottom of an editor, made of chips.',
    },
    use: {
      fr: 'Pour dire si le travail est valide, sa taille, la sélection et l’enregistrement.',
      en: 'To say whether the work is valid, how big it is, what is selected and if it is saved.',
    },
    props: [
      ['items', 'StatusItem[]'],
      ['label', 'string'],
    ],
    app,
    where: { fr: 'L’état du plan.', en: 'The state of the plan.' },
    Demo: StatusBarDemo,
  }),
  doc({
    name: 'DragReadout',
    group: 'ui',
    what: {
      fr: 'La valeur affichée pendant un glissement, à largeur fixe.',
      en: 'The value shown while dragging, at a fixed width.',
    },
    use: {
      fr: 'Près de l’objet déplacé ou tourné. Il disparaît à la fin du geste.',
      en: 'Near the object being moved or turned. It goes away when the drag ends.',
    },
    props: [
      ['value', 'number | null'],
      ['unit', 'string', "'°'"],
      ['decimals', 'number', '0'],
    ],
    app,
    where: { fr: 'L’angle d’une serre.', en: 'The angle of a greenhouse.' },
    Demo: ReadoutDemo,
  }),
  doc({
    name: 'ViewCube',
    group: 'three',
    what: {
      fr: 'Le cube d’orientation d’une vue 3D, avec 26 zones et la bascule Iso ou Perspective.',
      en: 'The orientation cube of a 3D view, with 26 zones and the Iso or Persp switch.',
    },
    use: {
      fr: 'Dans le coin d’une vue 3D. Inutile sur une vue plane.',
      en: 'In the corner of a 3D view. Not needed on a flat view.',
    },
    props: [
      ['quaternion', '[x, y, z, w]'],
      ['onSnap', '(direction) => void'],
      ['perspective', 'boolean', 'hidden'],
    ],
    app,
    where: { fr: 'La vue du champ.', en: 'The view of the field.' },
    Demo: ViewCubeDemo,
  }),
];
