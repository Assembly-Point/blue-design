/**
 * usePbr.ts: the React hook that gives a 3D surface its generated PBR maps.
 *
 * Where it lives: packages/three. Components that need a textured surface (StudioFloor, showcase materials)
 * call usePbrMaps instead of creating textures themselves.
 *
 * What it gives you: usePbrMaps(kind, color, repeat, seed) returns albedo, normal and roughness maps for the
 * surface kind and colour. The size and filtering follow the quality tier from useSceneEnv, so a low-end
 * device gets smaller maps without any code in the caller.
 *
 * Worth knowing: the maps are created inside useMemo and disposed when the component unmounts or the inputs
 * change. Do not keep a map after its component is gone, or the GPU memory is never freed.
 */
import { useEffect, useMemo } from 'react';
import { useSceneEnv } from './env';
import { createPbrMaps, type PbrMaps, type SurfaceKind } from './textures';

/** Generated PBR maps sized and filtered for the current quality tier; disposed on unmount or change. */
export function usePbrMaps(kind: SurfaceKind, color: string, repeat = 4, seed = 7): PbrMaps {
  const { quality } = useSceneEnv();
  const maps = useMemo(
    () =>
      createPbrMaps(kind, color, {
        size: quality.textureSize,
        anisotropy: quality.anisotropy,
        repeat,
        seed,
      }),
    [kind, color, quality.textureSize, quality.anisotropy, repeat, seed],
  );
  useEffect(() => () => maps.dispose(), [maps]);
  return maps;
}
