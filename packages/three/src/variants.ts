/**
 * variants.ts: the list of 3D variants the design wiki shows, one entry per demo.
 *
 * Where it lives: packages/three, next to demos.tsx. The wiki read this list so the team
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
  PickerDemo,
  SceneDemo,
  ViewportDemo,
} from './demos/componentDemos';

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
    id: 'hero-fold',
    component: 'HeroScene',
    name: 'Folding card',
    note: 'A three-panel paper card that folds and unfolds on its hinges.',
    render: () => h(HeroDemo, { kind: 'fold' }),
  },
  {
    id: 'viewport-grid',
    component: 'Viewport3D',
    name: 'Viewport with grid',
    note: 'Orbit, pan, zoom, view cube, grid. F fits to content, G toggles the grid.',
    render: () => h(ViewportDemo, { grid: true }),
  },
  {
    id: 'picker-outline',
    component: 'Picker',
    name: 'Outline picking',
    note: 'Hover outlines in the muted token, selection in the accent token.',
    render: () => h(PickerDemo, { gizmo: false }),
  },
  {
    id: 'map-value',
    component: 'MapExtrusion',
    name: 'Map by value',
    note: 'GeoJSON-like regions extruded by value, shaded panel to accent. No network.',
    render: () => h(MapDemo, { colorMode: 'value' }),
  },
];
