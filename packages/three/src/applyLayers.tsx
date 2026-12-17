/**
 * applyLayers.tsx: makes the display switches take effect inside the 3D canvas.
 *
 * Where it lives: packages/three. Scene.tsx mounts it inside the canvas, next to the lights.
 *
 * What it gives you: <DisplayLayerApplier layers shadowsAllowed /> sets materials (maps, wireframe,
 * X-ray), object visibility (scene), light visibility and the generated environment (lights), and
 * the shadow casting (shadows). It stores each material's original settings, so switching a layer
 * back on restores exactly what the scene had.
 *
 * Worth knowing: the scene can change under it (models load late, drei re-sets the environment), so
 * it re-applies every 30 frames as well as on each change. Everything it does is idempotent. The
 * ambient occlusion switch is not here: Effects.tsx reads it, because it is a post pass.
 */
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  DoubleSide,
  type Light,
  type Material,
  type Object3D,
  type Scene,
  type Side,
  type Texture,
} from 'three';
import {
  type DisplayLayers,
  effectiveShadows,
  isKept,
  KEEP_KEY,
  XRAY_OPACITY,
} from './displayLayers';

const TEXTURE_KEYS = [
  'map',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'aoMap',
  'emissiveMap',
  'alphaMap',
] as const;
type TextureKey = (typeof TEXTURE_KEYS)[number];

interface Original {
  textures: Record<TextureKey, Texture | null>;
  transparent: boolean;
  opacity: number;
  depthWrite: boolean;
  side: Side;
}

/** Each material's settings as the scene first had them, so turning a layer off and on is lossless. */
const originals = new WeakMap<Material, Original>();
/** The environment we took away while the lights layer is off. */
const stashedEnv = new WeakMap<Scene, Texture | null>();

type Slots = Record<string, unknown>;

function capture(mat: Material): Original {
  const slots = mat as unknown as Slots;
  const textures = {} as Record<TextureKey, Texture | null>;
  for (const key of TEXTURE_KEYS) textures[key] = (slots[key] as Texture | null) ?? null;
  return {
    textures,
    transparent: mat.transparent,
    opacity: mat.opacity,
    depthWrite: mat.depthWrite,
    side: mat.side,
  };
}

/** Sets one material to match the layers. Returns true when the shader must recompile. */
function applyMaterial(mat: Material, layers: DisplayLayers): boolean {
  let orig = originals.get(mat);
  if (!orig) {
    orig = capture(mat);
    originals.set(mat, orig);
  }
  const slots = mat as unknown as Slots;
  let recompile = false;
  for (const key of TEXTURE_KEYS) {
    const want = layers.textures ? orig.textures[key] : null;
    if (slots[key] !== want) {
      slots[key] = want;
      recompile = true;
    }
  }
  const side = layers.xray ? DoubleSide : orig.side;
  if (mat.side !== side) {
    mat.side = side;
    recompile = true;
  }
  (mat as Material & { wireframe: boolean }).wireframe = layers.wireframe;
  mat.transparent = layers.xray ? true : orig.transparent;
  mat.opacity = layers.xray ? XRAY_OPACITY : orig.opacity;
  mat.depthWrite = layers.xray ? false : orig.depthWrite;
  if (recompile) mat.needsUpdate = true;
  return recompile;
}

function materialsOf(obj: Object3D): Material[] {
  const m = (obj as { material?: Material | Material[] }).material;
  if (!m) return [];
  return Array.isArray(m) ? m : [m];
}

function applyScene(
  scene: Scene,
  layers: DisplayLayers,
  shadowsOn: boolean,
  forceRecompile: boolean,
) {
  scene.traverse((obj) => {
    if (isKept(obj)) return;
    if ((obj as { isMesh?: boolean }).isMesh) {
      obj.visible = layers.scene;
      for (const mat of materialsOf(obj)) {
        const recompile = applyMaterial(mat, layers);
        if (recompile || forceRecompile) mat.needsUpdate = true;
      }
    }
    if ((obj as Light).isLight) {
      obj.visible = layers.lights;
      const light = obj as Light & { castShadow?: boolean };
      if (light.castShadow !== undefined) light.castShadow = shadowsOn;
    }
  });

  if (!layers.lights && scene.environment) {
    stashedEnv.set(scene, scene.environment);
    scene.environment = null;
  } else if (layers.lights && !scene.environment && stashedEnv.has(scene)) {
    scene.environment = stashedEnv.get(scene) ?? null;
    stashedEnv.delete(scene);
  }
}

export interface DisplayLayerApplierProps {
  layers: DisplayLayers;
  /** The quality tier allows shadows. The shadows layer alone cannot turn them on. */
  shadowsAllowed: boolean;
}

/**
 * Applies the display layers to everything in the scene. Renders a flat fallback light while the
 * lights layer is off, so unlit objects stay readable.
 */
export function DisplayLayerApplier({ layers, shadowsAllowed }: DisplayLayerApplierProps) {
  const scene = useThree((s) => s.scene);
  const gl = useThree((s) => s.gl);
  const shadowsOn = effectiveShadows(layers, shadowsAllowed);
  const lastShadows = useRef<boolean | null>(null);
  const frame = useRef(0);

  const apply = useMemo(
    () => () => {
      const flip = lastShadows.current !== null && lastShadows.current !== shadowsOn;
      lastShadows.current = shadowsOn;
      gl.shadowMap.enabled = shadowsOn;
      applyScene(scene, layers, shadowsOn, flip);
    },
    [scene, gl, layers, shadowsOn],
  );

  useEffect(() => {
    apply();
  }, [apply]);

  // Models that load late and environment changes from drei arrive after the first apply.
  useFrame(() => {
    frame.current += 1;
    if (frame.current % 30 === 0) apply();
  });

  if (layers.lights) return null;
  return <ambientLight args={[0xffffff, 1.4]} userData={{ [KEEP_KEY]: true }} />;
}
