/**
 * catalog.ts: the French and English strings of the 3D package (viewport, quality panel, scene, demos)
 *
 * Context: declared with defineMessages from @blue-design/i18n and registered for the parity test.
 * Components read text with useT(); the quality tier names are looked up through TIER_KEY.
 */
import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';

export const threeMessages = registerCatalog(
  'three',
  defineMessages(
    {
      'Three.Viewport.Label': 'Fenêtre 3D. F ajuste au contenu, G affiche ou masque la grille.',
      'Three.Viewport.Fit.Label': 'Ajuster au contenu (F)',
      'Three.Viewport.Fit.Action': 'Ajuster',
      'Three.Viewport.Grid.Label': 'Afficher ou masquer la grille (G)',
      'Three.Viewport.Grid.Action': 'Grille',
      'Three.Scene.Restoring.Loading': 'Restauration de la vue 3D',
      'Three.Quality.Panel.Summary.Label': 'Qualité · {tier}',
      'Three.Quality.Preset.Label': 'Niveau',
      'Three.Quality.Shadows.Label': 'Ombres',
      'Three.Quality.Ao.Label': 'Occlusion ambiante',
      'Three.Quality.Aa.Label': 'Anticrénelage',
      'Three.Quality.Bloom.Label': 'Halo lumineux',
      'Three.Quality.Resolution.Label': 'Résolution',
      'Three.Quality.Option.Auto.Label': 'Auto',
      'Three.Quality.Option.On.Label': 'Oui',
      'Three.Quality.Option.Off.Label': 'Non',
      'Three.Quality.Option.None.Label': 'Aucun',
      'Three.Quality.Tier.Auto.Label': 'Auto · {tier}',
      'Three.Quality.Tier.Low.Label': 'Bas',
      'Three.Quality.Tier.Medium.Label': 'Moyen',
      'Three.Quality.Tier.High.Label': 'Élevé',
      'Three.Quality.Tier.Ultra.Label': 'Ultra',
      'Three.Quality.Reset.Action': 'Réinitialiser',
      'Three.Quality.Lowered.Status': 'Qualité réduite à {tier}',
      'Three.Quality.Undo.Action': 'Annuler',
      'Three.Demo.Picker.Label': 'Sélecteur',
    },
    {
      'Three.Viewport.Label': '3D viewport. F fits to content, G toggles the grid.',
      'Three.Viewport.Fit.Label': 'Fit to content (F)',
      'Three.Viewport.Fit.Action': 'Fit',
      'Three.Viewport.Grid.Label': 'Toggle grid (G)',
      'Three.Viewport.Grid.Action': 'Grid',
      'Three.Scene.Restoring.Loading': 'Restoring the 3D view',
      'Three.Quality.Panel.Summary.Label': 'Quality · {tier}',
      'Three.Quality.Preset.Label': 'Preset',
      'Three.Quality.Shadows.Label': 'Shadows',
      'Three.Quality.Ao.Label': 'Ambient occlusion',
      'Three.Quality.Aa.Label': 'Antialiasing',
      'Three.Quality.Bloom.Label': 'Bloom',
      'Three.Quality.Resolution.Label': 'Resolution',
      'Three.Quality.Option.Auto.Label': 'Auto',
      'Three.Quality.Option.On.Label': 'On',
      'Three.Quality.Option.Off.Label': 'Off',
      'Three.Quality.Option.None.Label': 'None',
      'Three.Quality.Tier.Auto.Label': 'Auto · {tier}',
      'Three.Quality.Tier.Low.Label': 'Low',
      'Three.Quality.Tier.Medium.Label': 'Medium',
      'Three.Quality.Tier.High.Label': 'High',
      'Three.Quality.Tier.Ultra.Label': 'Ultra',
      'Three.Quality.Reset.Action': 'Reset',
      'Three.Quality.Lowered.Status': 'Quality lowered to {tier}',
      'Three.Quality.Undo.Action': 'Undo',
      'Three.Demo.Picker.Label': 'Picker',
    },
  ),
);

export const { useT } = createI18n(threeMessages);

/** The catalog key of each quality tier name, so the panel can translate it. */
export const TIER_KEY = {
  low: 'Three.Quality.Tier.Low.Label',
  medium: 'Three.Quality.Tier.Medium.Label',
  high: 'Three.Quality.Tier.High.Label',
  ultra: 'Three.Quality.Tier.Ultra.Label',
} as const;
