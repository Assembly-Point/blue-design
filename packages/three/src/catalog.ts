/**
 * catalog.ts: the French and English strings of the 3D package (viewport, quality panel, 3D demos with blueberry sample scenes, variants)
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
      'Three.Page.Title': '3D',
      'Three.Demo.Scene.Label': 'Une grappe de bleuets',
      'Three.Hero.Bush.Label': 'Un bleuetier qui tourne lentement',
      'Three.Hero.Pie.Label': 'Une tarte aux bleuets qui se monte et cuit',
      'Three.Hero.Orchard.Label': 'Champs hexagonaux de la ferme',
      'Three.Demo.Orchard.Label': 'Rangées de bleuetiers',
      'Three.Demo.Viewport.Label': 'Un bleuetier et sa caisse',
      'Three.Demo.Map.Label': 'Les champs de la ferme, extrudés selon le rendement',
      'Three.Demo.Material.Label': 'Matériaux procéduraux',
      'Three.Spinner.Label': 'Bleuet en rotation',
      'Three.Ripeness.Label': 'Maturité',
      'Three.Ripeness.Green': 'Verte',
      'Three.Ripeness.Red': 'Rouge',
      'Three.Ripeness.Blue': 'Bleue',
      'Three.Material.Berry.Label': 'Peau du bleuet',
      'Three.Material.Leaf.Label': 'Feuille',
      'Three.Material.Soil.Label': 'Sol acide',
      'Three.Material.Crust.Label': 'Pâte à tarte',
      'Three.Material.Crate.Label': 'Caisse en bois',
      'Three.Crate.Bluecrop.Name': 'Caisse Bluecrop',
      'Three.Crate.Duke.Name': 'Caisse Duke',
      'Three.Crate.Liberty.Name': 'Caisse Liberty',
      'Three.Demo.Pot.Name': 'Bleuetier en pot',
      'Three.Demo.Picked.Crate': '{name} : {kg} kg',
      'Three.Demo.Picked.None': 'Aucune sélection',
      'Three.Map.Unit': 't',
      'Three.Variant.ScenePlain.Name': 'Scène simple\u00a0: grappe',
      'Three.Variant.ScenePlain.Note':
        'Une scène simple éclairée par les jetons, qui se met en pause hors écran et respecte le mouvement réduit. Le curseur fait mûrir la grappe.',
      'Three.Variant.HeroBush.Name': 'Héros animé\u00a0: bleuetier',
      'Three.Variant.HeroBush.Note':
        'Un bleuetier sur sa butte de terre. Les baies passent du vert au rouge puis au bleu profond, chacune à son rythme, et les feuilles bougent au vent.',
      'Three.Variant.HeroPie.Name': 'Héros animé\u00a0: tarte',
      'Three.Variant.HeroPie.Note':
        'Les baies tombent dans la croûte, le treillis se pose lanière par lanière, puis la pâte dore. Une boucle de douze secondes.',
      'Three.Variant.HeroOrchard.Name': 'Carte de prismes\u00a0: champs hexagonaux',
      'Three.Variant.HeroOrchard.Note':
        'Un patchwork de champs : plus le rendement est riche, plus le prisme est haut et bleu. Les champs riches mûrissent en premier.',
      'Three.Variant.Viewport.Name': 'Fenêtre avec grille',
      'Three.Variant.Viewport.Note':
        'Orbite, panoramique, zoom, cube de vue, grille. F ajuste au contenu, G affiche la grille.',
      'Three.Variant.Picker.Name': 'Sélection par contour',
      'Three.Variant.Picker.Note':
        'Des caisses de bleuets et un plant en pot. Le survol trace un contour discret, la sélection un contour d’accent.',
      'Three.Variant.Map.Name': 'Carte extrudée\u00a0: champs',
      'Three.Variant.Map.Note':
        'Une carte 3D extrudée selon une valeur, ici le rendement de la saison, avec des arbustes qui mûrissent selon l’état du champ. Les données sont fictives (une bleuetière). Aucun réseau.',
      'Three.Variant.Material.Name': 'Matériaux procéduraux',
      'Three.Variant.Material.Note':
        'Textures générées dans le navigateur, sans fichier image : peau de baie, feuille, sol acide, pâte à tarte et caisse en bois.',
      'Three.Variant.Orchard.Name': 'Instanciation\u00a0: rangées',
      'Three.Variant.Orchard.Note':
        'Des milliers d’arbustes en deux maillages instanciés. Le niveau de qualité éclaircit les rangées, le vent est calculé par la carte graphique.',
      'Three.Variant.Quality.Name': 'Comparaison de qualité',
      'Three.Variant.Quality.Note':
        'Bas et Ultra côte à côte sur le même plateau tournant : ombres, occlusion, anticrénelage et textures.',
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
      'Three.Page.Title': '3D',
      'Three.Demo.Scene.Label': 'A cluster of blueberries',
      'Three.Hero.Bush.Label': 'A blueberry bush, slowly turning',
      'Three.Hero.Pie.Label': 'A blueberry pie assembling and baking',
      'Three.Hero.Orchard.Label': 'Hexagonal fields of the farm',
      'Three.Demo.Orchard.Label': 'Rows of blueberry bushes',
      'Three.Demo.Viewport.Label': 'A blueberry bush and its crate',
      'Three.Demo.Map.Label': 'The farm’s fields, extruded by yield',
      'Three.Demo.Material.Label': 'Procedural materials',
      'Three.Spinner.Label': 'Spinning blueberry',
      'Three.Ripeness.Label': 'Ripeness',
      'Three.Ripeness.Green': 'Green',
      'Three.Ripeness.Red': 'Red',
      'Three.Ripeness.Blue': 'Blue',
      'Three.Material.Berry.Label': 'Berry skin',
      'Three.Material.Leaf.Label': 'Leaf',
      'Three.Material.Soil.Label': 'Acid soil',
      'Three.Material.Crust.Label': 'Pie crust',
      'Three.Material.Crate.Label': 'Wooden crate',
      'Three.Crate.Bluecrop.Name': 'Bluecrop crate',
      'Three.Crate.Duke.Name': 'Duke crate',
      'Three.Crate.Liberty.Name': 'Liberty crate',
      'Three.Demo.Pot.Name': 'Potted bush',
      'Three.Demo.Picked.Crate': '{name}: {kg} kg',
      'Three.Demo.Picked.None': 'Nothing selected',
      'Three.Map.Unit': 't',
      'Three.Variant.ScenePlain.Name': 'Plain scene: cluster',
      'Three.Variant.ScenePlain.Note':
        'A plain scene lit by the tokens that pauses offscreen and respects reduced motion. The slider ripens the cluster.',
      'Three.Variant.HeroBush.Name': 'Animated hero: bush',
      'Three.Variant.HeroBush.Note':
        'A blueberry bush on its mound of soil. Berries go from green to red to deep blue, each at its own pace, and the leaves move in the wind.',
      'Three.Variant.HeroPie.Name': 'Animated hero: pie',
      'Three.Variant.HeroPie.Note':
        'Berries drop into the crust, the lattice goes on strip by strip, then the dough turns golden. A twelve second loop.',
      'Three.Variant.HeroOrchard.Name': 'Prism map: hex fields',
      'Three.Variant.HeroOrchard.Note':
        'A patchwork of fields: the richer the yield, the taller and bluer the prism. Rich fields ripen first.',
      'Three.Variant.Viewport.Name': 'Viewport with grid',
      'Three.Variant.Viewport.Note':
        'Orbit, pan, zoom, view cube, grid. F fits to content, G toggles the grid.',
      'Three.Variant.Picker.Name': 'Outline picking',
      'Three.Variant.Picker.Note':
        'Crates of berries and a potted bush. Hover draws a muted outline, selection an accent outline.',
      'Three.Variant.Map.Name': 'Extruded map: fields',
      'Three.Variant.Map.Note':
        'A 3D map extruded by a value, here the season yield, with bushes that ripen with the state of each field. The data is fictional (a blueberry farm). No network.',
      'Three.Variant.Material.Name': 'Procedural materials',
      'Three.Variant.Material.Note':
        'Textures generated in the browser with no image file: berry skin, leaf, acid soil, pie crust and a wooden crate.',
      'Three.Variant.Orchard.Name': 'Instancing: rows',
      'Three.Variant.Orchard.Note':
        'Thousands of bushes in two instanced meshes. The quality tier thins the rows and the graphics card computes the wind.',
      'Three.Variant.Quality.Name': 'Quality comparison',
      'Three.Variant.Quality.Note':
        'Low and Ultra side by side on the same turntable: shadows, occlusion, antialiasing and textures.',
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
