/**
 * useDisplayLayers.ts: the state hook for the 3D display switches.
 *
 * Where it lives: packages/three. Scene calls it when it is told to show the layer bar on its own,
 * and an app can call it to keep the state where it wants (for example to share it between two views).
 *
 * What it gives you: useDisplayLayers(initial?) returns [layers, toggle, set]. toggle flips one
 * switch by key, set replaces the whole state. Both keep the object identity stable when nothing changes.
 *
 * Worth knowing: the state lives in the component, not the URL, so a reload resets it to the defaults.
 */
import { useCallback, useState } from 'react';
import { DEFAULT_LAYERS, type DisplayLayers, type LayerKey, toggleLayer } from './displayLayers';

export function useDisplayLayers(initial: DisplayLayers = DEFAULT_LAYERS) {
  const [layers, setLayers] = useState<DisplayLayers>(initial);
  const toggle = useCallback((key: LayerKey) => setLayers((cur) => toggleLayer(cur, key)), []);
  return [layers, toggle, setLayers] as const;
}
