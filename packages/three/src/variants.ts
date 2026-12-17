/**
 * variants.ts: the list of 3D variants the design wiki shows, one entry per demo.
 *
 * Where it lives: packages/three, next to demos.tsx. The wiki and the Vetos page read this list so the team
 * can compare each 3D component (scene, hero, viewer, picker, map, material, quality comparison) and veto
 * the ones they dislike.
 *
 * What it gives you: `variants` is an array of entries, each with an id, a component name, a display name
 * and a render function that draws the matching demo from demos.tsx.
 *
 * Worth knowing: nothing in a production app imports this file. Add a variant here when you add a demo,
 * or it will not show up in the wiki.
 */
import { createElement as h, type ReactNode } from 'react';
import {
  HeroDemo,
  MapDemo,
  MaterialDemo,
  PickerDemo,
  QualityCompareDemo,
  SceneDemo,
  ViewportDemo,
} from './componentDemos';

export interface VariantMeta {
  id: string;
  component: string;
  name: string;
  note: string;
  render: () => ReactNode;
}

export const variants: VariantMeta[] = [
  {
    id: 'scene-plain',
    component: 'Scene',
    name: 'Plain scene',
    note: 'Token-lit canvas that pauses offscreen and respects reduced motion.',
    render: () => h(SceneDemo, {}),
  },
  {
    id: 'scene-stats',
    component: 'Scene',
    name: 'With perf overlay',
    note: 'Same scene with the fps, draw-call and triangle overlay on.',
    render: () => h(SceneDemo, { stats: true }),
  },
  {
    id: 'hero-dot',
    component: 'HeroScene',
    name: 'The dot',
    note: 'A living circle with squares and triangles in orbit: the philosophy.',
    render: () => h(HeroDemo, { kind: 'dot' }),
  },
  {
    id: 'hero-fold',
    component: 'HeroScene',
    name: 'Folding card',
    note: 'A three-panel paper card that folds and unfolds on its hinges.',
    render: () => h(HeroDemo, { kind: 'fold' }),
  },
  {
    id: 'hero-hex',
    component: 'HeroScene',
    name: 'Hex terrain',
    note: 'Instanced hex prisms rolling over a smooth height field, coloured by tokens.',
    render: () => h(HeroDemo, { kind: 'hex' }),
  },
  {
    id: 'viewport-grid',
    component: 'Viewport3D',
    name: 'Viewport with grid',
    note: 'Orbit, pan, zoom, view cube, grid. F fits to content, G toggles the grid.',
    render: () => h(ViewportDemo, { grid: true }),
  },
  {
    id: 'viewport-bare',
    component: 'Viewport3D',
    name: 'Viewport without grid',
    note: 'Same frame, grid hidden by default.',
    render: () => h(ViewportDemo, { grid: false }),
  },
  {
    id: 'picker-outline',
    component: 'Picker',
    name: 'Outline picking',
    note: 'Hover outlines in the muted token, selection in the accent token.',
    render: () => h(PickerDemo, { gizmo: false }),
  },
  {
    id: 'picker-gizmo',
    component: 'Picker',
    name: 'Picking with gizmo',
    note: 'Selecting an object attaches a move gizmo; camera controls pause while dragging.',
    render: () => h(PickerDemo, { gizmo: true }),
  },
  {
    id: 'map-value',
    component: 'MapExtrusion',
    name: 'Map by value',
    note: 'GeoJSON-like regions extruded by value, shaded panel to accent. No network.',
    render: () => h(MapDemo, { colorMode: 'value' }),
  },
  {
    id: 'map-category',
    component: 'MapExtrusion',
    name: 'Map by category',
    note: 'Same data with one token colour per region.',
    render: () => h(MapDemo, { colorMode: 'category' }),
  },
  {
    id: 'viewport-materials',
    component: 'Viewport3D',
    name: 'Material showcase',
    note: 'Generated PBR textures (albedo, normal, roughness) on a studio floor with shadows, AO and contact shadows.',
    render: () => h(MaterialDemo, {}),
  },
  {
    id: 'scene-quality-compare',
    component: 'Scene',
    name: 'Quality comparison',
    note: 'Low and Ultra side by side on the same turntable: shadows, ambient occlusion, SMAA and textures.',
    render: () => h(QualityCompareDemo, {}),
  },
];
