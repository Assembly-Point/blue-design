/**
 * variants.ts: the list of 3D variants the design wiki shows, one entry per demo.
 *
 * Where it lives: packages/three, next to demos/componentDemos.tsx. The wiki and the /demo/3d page read
 * this list so the team can compare each 3D component (scene, heroes, viewer, picker, field map, materials,
 * orchard, quality comparison) and veto the ones they dislike.
 * What it gives you: `variants` is an array of entries, each with an id, a component name, a display name
 * and note (English) and the catalog keys of the French and English versions (nameKey, noteKey), plus a
 * render function that draws the matching demo.
 * Worth knowing: nothing in a production app imports this file. Add a variant here when you add a demo,
 * or it will not show up in the wiki. Every demo is about blueberries: a bush, a pie, hex fields, crates,
 * the farm's field map, farm materials, rows of bushes.
 */
import { createElement as h, type ReactNode } from 'react';
import {
  HeroDemo,
  MapDemo,
  MaterialDemo,
  OrchardDemo,
  PickerDemo,
  QualityCompareDemo,
  SceneDemo,
  ViewportDemo,
} from './demos/componentDemos';

type Key<T extends string> = `Three.Variant.${T}.Name` | `Three.Variant.${T}.Note`;
type VariantName =
  | 'ScenePlain'
  | 'HeroBush'
  | 'HeroPie'
  | 'HeroOrchard'
  | 'Viewport'
  | 'Picker'
  | 'Map'
  | 'Material'
  | 'Orchard'
  | 'Quality';

export interface VariantMeta {
  id: string;
  component: string;
  /** English name and note, for code that has no translator at hand. */
  name: string;
  note: string;
  /** Catalog keys of the translated name and note (see catalog.ts). */
  nameKey: Key<VariantName>;
  noteKey: Key<VariantName>;
  render: () => ReactNode;
}

export const variants: VariantMeta[] = [
  {
    id: 'scene-plain',
    component: 'Scene',
    name: 'Cluster',
    note: 'A plain scene lit by the tokens that pauses offscreen and respects reduced motion.',
    nameKey: 'Three.Variant.ScenePlain.Name',
    noteKey: 'Three.Variant.ScenePlain.Note',
    render: () => h(SceneDemo, {}),
  },
  {
    id: 'hero-bush',
    component: 'BushHero',
    name: 'Bush',
    note: 'A blueberry bush that turns slowly; berries ripen from green to red to deep blue.',
    nameKey: 'Three.Variant.HeroBush.Name',
    noteKey: 'Three.Variant.HeroBush.Note',
    render: () => h(HeroDemo, { kind: 'bush' }),
  },
  {
    id: 'hero-pie',
    component: 'PieHero',
    name: 'Blueberry pie',
    note: 'Berries drop into the crust, the lattice goes on, the dough bakes. A twelve second loop.',
    nameKey: 'Three.Variant.HeroPie.Name',
    noteKey: 'Three.Variant.HeroPie.Note',
    render: () => h(HeroDemo, { kind: 'pie' }),
  },
  {
    id: 'hero-orchard',
    component: 'OrchardHexHero',
    name: 'Hex fields',
    note: 'A patchwork of fields: the richer the yield, the taller and bluer the prism.',
    nameKey: 'Three.Variant.HeroOrchard.Name',
    noteKey: 'Three.Variant.HeroOrchard.Note',
    render: () => h(HeroDemo, { kind: 'orchard' }),
  },
  {
    id: 'viewport-grid',
    component: 'Viewport3D',
    name: 'Viewport with grid',
    note: 'Orbit, pan, zoom, view cube, grid. F fits to content, G toggles the grid.',
    nameKey: 'Three.Variant.Viewport.Name',
    noteKey: 'Three.Variant.Viewport.Note',
    render: () => h(ViewportDemo, { grid: true }),
  },
  {
    id: 'picker-outline',
    component: 'Picker',
    name: 'Outline picking',
    note: 'Crates of berries and a potted bush. Hover outlines in the muted token, selection in the accent token.',
    nameKey: 'Three.Variant.Picker.Name',
    noteKey: 'Three.Variant.Picker.Note',
    render: () => h(PickerDemo, { gizmo: false }),
  },
  {
    id: 'map-value',
    component: 'MapExtrusion',
    name: 'Field map',
    note: "The farm's fields extruded by season yield and planted with bushes. No network.",
    nameKey: 'Three.Variant.Map.Name',
    noteKey: 'Three.Variant.Map.Note',
    render: () => h(MapDemo, { colorMode: 'value' }),
  },
  {
    id: 'material-farm',
    component: 'MaterialShowcase',
    name: 'Farm materials',
    note: 'Berry skin, leaf, acid soil, pie crust and a wooden crate, generated in the browser.',
    nameKey: 'Three.Variant.Material.Name',
    noteKey: 'Three.Variant.Material.Note',
    render: () => h(MaterialDemo, {}),
  },
  {
    id: 'orchard-rows',
    component: 'OrchardRows',
    name: 'Orchard rows',
    note: 'Thousands of bushes in two instanced meshes; the quality tier thins the rows.',
    nameKey: 'Three.Variant.Orchard.Name',
    noteKey: 'Three.Variant.Orchard.Note',
    render: () => h(OrchardDemo, {}),
  },
  {
    id: 'quality-compare',
    component: 'ComparisonRig',
    name: 'Quality comparison',
    note: 'Low and Ultra side by side on the same turntable.',
    nameKey: 'Three.Variant.Quality.Name',
    noteKey: 'Three.Variant.Quality.Note',
    render: () => h(QualityCompareDemo, {}),
  },
];
