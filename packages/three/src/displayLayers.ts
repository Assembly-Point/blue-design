/**
 * displayLayers.ts: the seven display switches every 3D view can offer (textures, X-ray, wireframe,
 * scene, lights, shadows, ambient occlusion), as plain data and pure rules.
 *
 * Where it lives: packages/three. The React side is in useDisplayLayers.ts, the scene side in
 * applyLayers.tsx and the buttons in DisplayLayerBar.tsx. Keeping the rules here means a test can
 * check them without a WebGL context.
 *
 * What it gives you: DisplayLayers (the state), DEFAULT_LAYERS (everything on, X-ray and wireframe
 * off), LAYER_KEYS (the order the buttons show), toggleLayer and effectiveAo. isKept tells the
 * scene code which objects belong to the backdrop (the floor, the grid, the view cube) and must
 * never be hidden by a layer switch.
 *
 * Worth knowing: "scene" hides the models and keeps the backdrop, "lights" hides the light sources
 * and the generated environment (a flat ambient light takes over so objects stay readable), and
 * ambient occlusion only exists on the quality tiers that build the post chain, so the button is
 * unavailable on the others.
 */
import type { Object3D } from 'three';

export interface DisplayLayers {
  /** Material maps (colour, normal, roughness, metal, AO, emissive). Off shows flat colour. */
  textures: boolean;
  /** See-through materials, so the parts behind the surface show. */
  xray: boolean;
  /** Triangle edges instead of filled faces. */
  wireframe: boolean;
  /** The models and objects. The backdrop (floor, grid) stays. */
  scene: boolean;
  /** Light sources and the generated environment. Off gives a flat, even light. */
  lights: boolean;
  /** Cast shadows. Needs a quality tier that supports shadows. */
  shadows: boolean;
  /** Screen-space ambient occlusion. Needs a quality tier that builds the post chain. */
  ao: boolean;
}

export type LayerKey = keyof DisplayLayers;

export const LAYER_KEYS: readonly LayerKey[] = [
  'textures',
  'xray',
  'wireframe',
  'scene',
  'lights',
  'shadows',
  'ao',
];

export const DEFAULT_LAYERS: DisplayLayers = {
  textures: true,
  xray: false,
  wireframe: false,
  scene: true,
  lights: true,
  shadows: true,
  ao: true,
};

/** Opacity of the see-through materials when X-ray is on. */
export const XRAY_OPACITY = 0.28;

/** Returns a new state with one switch flipped. The input is never changed. */
export function toggleLayer(layers: DisplayLayers, key: LayerKey): DisplayLayers {
  return { ...layers, [key]: !layers[key] };
}

/** Ambient occlusion only draws when the quality tier builds the post chain as well. */
export function effectiveAo(layers: DisplayLayers, tierAo: boolean): boolean {
  return layers.ao && tierAo;
}

/** Shadows only draw when the quality tier allows them as well. */
export function effectiveShadows(layers: DisplayLayers, tierShadows: boolean): boolean {
  return layers.shadows && tierShadows;
}

/** Marker in userData: the object and everything under it belongs to the backdrop or the fallback light. */
export const KEEP_KEY = 'blueDesignKeep';

/** True when the object, or one of its ancestors, is marked to be kept through every layer switch. */
export function isKept(obj: Object3D): boolean {
  let cur: Object3D | null = obj;
  while (cur) {
    if (cur.userData[KEEP_KEY] === true) return true;
    cur = cur.parent;
  }
  return false;
}
