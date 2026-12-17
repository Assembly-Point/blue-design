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
