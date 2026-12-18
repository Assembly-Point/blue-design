/**
 * layerMessages.ts: the French and English labels of the 3D display layer buttons.
 *
 * Where it lives: packages/three. Declared with defineMessages from @blue-design/i18n and registered
 * for the parity test, like every other package catalog.
 */
import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';

export const layerMessages = registerCatalog(
  'three.layers',
  defineMessages(
    {
      'Layers.Group.Label': 'Couches d’affichage 3D',
      'Layers.Textures.Label': 'Textures',
      'Layers.Xray.Label': 'Rayons X',
      'Layers.Wireframe.Label': 'Fil de fer',
      'Layers.Scene.Label': 'Scène',
      'Layers.Lights.Label': 'Lumières',
      'Layers.Shadows.Label': 'Ombres',
      'Layers.Ao.Label': 'Occlusion ambiante',
      'Layers.Unavailable.Label': 'Non disponible sur ce niveau de qualité',
    },
    {
      'Layers.Group.Label': '3D display layers',
      'Layers.Textures.Label': 'Textures',
      'Layers.Xray.Label': 'X-ray',
      'Layers.Wireframe.Label': 'Wireframe',
      'Layers.Scene.Label': 'Scene',
      'Layers.Lights.Label': 'Lights',
      'Layers.Shadows.Label': 'Shadows',
      'Layers.Ao.Label': 'Ambient occlusion',
      'Layers.Unavailable.Label': 'Not available on this quality tier',
    },
  ),
);

export const { useT: useLayerT } = createI18n(layerMessages);
