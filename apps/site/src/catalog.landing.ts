import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';

/**
 * The front page (/) and the particles page. French is the source.
 * The front page describes the design workflow (styles, elements, components, screens) and lets each
 * component explain itself. The sample data inside the cards and the example screen is about blueberries.
 * The Site.Particles.* and Site.Motion.* keys belong to Particles.tsx and MotionRequiredBanner.tsx.
 */
export const landingMessages = registerCatalog(
  'site.landing',
  defineMessages(
    {
      'Site.Landing.Title': 'Blue Design',
      'Site.Landing.Lead':
        'Un seul système pour concevoir toutes les applications. Des jetons pour les styles, des composants qui s’expliquent d’eux-mêmes, et des écrans complets pour voir comment tout s’assemble.',
      'Site.Landing.Workflow.Title': 'Le flux de travail',
      'Site.Landing.Workflow.Text':
        'Quatre étapes, de la couleur à l’écran livré. Chaque étape a sa page.',
      'Site.Landing.Step.Styles.Title': 'Choisir les styles',
      'Site.Landing.Step.Styles.Text':
        'Habillages, mode clair ou sombre, échelle de texte, densité et couleurs. Tout vient de jetons de thème.',
      'Site.Landing.Step.Elements.Title': 'Partir des éléments',
      'Site.Landing.Step.Elements.Text':
        'Cercle, carré, triangle, texte et icône. Les formes de base que tout le reste assemble.',
      'Site.Landing.Step.Components.Title': 'Assembler les composants',
      'Site.Landing.Step.Components.Text':
        'Chaque composant liste ses propriétés, ses variantes et un exemple en direct.',
      'Site.Landing.Step.Screens.Title': 'Vérifier sur des écrans',
      'Site.Landing.Step.Screens.Text':
        'Des écrans complets, avec des données fictives de bleuetière, pour voir les composants travailler ensemble.',
      'Site.Landing.Components.Title': 'Composants en direct',
      'Site.Landing.Components.Text':
        'Touchez-les. Chaque carte est le vrai composant, dans le thème actif.',
      'Site.Landing.Components.All.Action': 'Tous les composants',
      'Site.Landing.Screen.Title': 'Un écran complet',
      'Site.Landing.Screen.Text':
        'Un tableau de bord assemblé avec les mêmes composants : indicateurs, graphiques et tableaux. Les données sont fictives (une bleuetière).',
      'Site.Landing.Screen.All.Action': 'Tous les écrans',
      'Site.Landing.Details.Action': 'Détails',
      'Site.Landing.Details.For': 'Détails de {title}',
      'Site.Landing.Card.Button.Title': 'Bouton',
      'Site.Landing.Card.Button.What':
        'L’action principale d’une page, toujours avec une icône. Quatre variantes.',
      'Site.Landing.Card.Outline.Title': 'Contour',
      'Site.Landing.Card.Outline.What': 'Une bordure perlée qui réagit à la voix.',
      'Site.Landing.Card.Shimmer.Title': 'Miroitement',
      'Site.Landing.Card.Shimmer.What': 'Un texte qui miroite pendant qu’un travail se fait.',
      'Site.Landing.Card.Glass.Title': 'Verre',
      'Site.Landing.Card.Glass.What': 'Une surface translucide, choisie par le thème.',
      'Site.Landing.Card.Popup.Title': 'Fenêtre et flou',
      'Site.Landing.Card.Popup.What':
        'Une fenêtre au-dessus de la page, avec un flou et un assombrissement réglables.',
      'Site.Landing.Card.Menu.Title': 'Menu',
      'Site.Landing.Card.Menu.What': 'Un menu déroulant, à la souris comme au clavier.',
      'Site.Landing.Card.Particles.Title': 'Particules',
      'Site.Landing.Card.Particles.What': 'Un seul système pour tous les effets.',
      'Site.Landing.Button.Primary': 'Principal',
      'Site.Landing.Button.Secondary': 'Secondaire',
      'Site.Landing.Button.Ghost': 'Fantôme',
      'Site.Landing.Button.Pearl.On': 'Perle activée',
      'Site.Landing.Button.Pearl.Off': 'Perle désactivée',
      'Site.Landing.Outline.Label': 'Décrire la photo du champ',
      'Site.Landing.Outline.Placeholder': 'Écrivez ou utilisez votre voix',
      'Site.Landing.Voice.Start.Label': 'Démarrer la voix',
      'Site.Landing.Voice.Stop.Label': 'Arrêter la voix',
      'Site.Landing.Voice.Stop.Action': 'Arrêter',
      'Site.Landing.Voice.Start.Action': 'Voix',
      'Site.Landing.Shimmer.Working': 'Rédaction de votre description',
      'Site.Landing.Shimmer.Done': 'Terminé',
      'Site.Landing.Shimmer.Finish.Action': 'Terminer',
      'Site.Landing.Shimmer.Start.Action': 'Commencer le travail',
      'Site.Landing.Glass.Title': 'Métadonnées de la photo',
      'Site.Landing.Glass.Text':
        'Le verre est un thème. Choisissez l’habillage Verre pour le voir sur chaque panneau.',
      'Site.Landing.Popup.Text':
        'Les fenêtres s’ouvrent par-dessus la page et floutent ce qui est derrière, dans chaque thème.',
      'Site.Landing.Popup.Open.Action': 'Ouvrir une fenêtre',
      'Site.Landing.Popup.Title': 'Métadonnées de la photo',
      'Site.Landing.Popup.Body': '12 photos de baies décrites. 3 en attente de vous.',
      'Site.Landing.Popup.Later.Action': 'Plus tard',
      'Site.Landing.Popup.Review.Action': 'Vérifier',
      'Site.Landing.Menu.Label': 'Menu',
      'Site.Landing.Menu.First': 'Premier',
      'Site.Landing.Menu.Second': 'Deuxième',
      'Site.Landing.Particles.Text':
        'Étincelles, confettis, lucioles, bulles et braises. Local à une boîte ou sur tout l’écran.',
      'Site.Particles.Title': 'Particules',
      'Site.Particles.Lead':
        'Un seul système pour tous les effets : local à une boîte ou sur tout l’écran, en rafale ou en ambiance continue. Choisissez-en un, puis cliquez sur la scène.',
      'Site.Particles.Amount': 'Intensité',
      'Site.Particles.Mood.Stop': 'Arrêter l’ambiance',
      'Site.Particles.Mood.Start': 'Garder l’ambiance',
      'Site.Particles.Screen.Action': 'Sur tout l’écran',
      'Site.Particles.Screen.Done': 'Fait',
      'Site.Motion.Banner.Title': 'Mouvement réduit activé',
      'Site.Motion.Banner.Text':
        'Cette démo a besoin d’animation. Le mouvement est réduit (par l’appareil, l’apparence ou le mode économie) : les effets ne s’afficheront pas correctement ici.',
    },
    {
      'Site.Landing.Title': 'Blue Design',
      'Site.Landing.Lead':
        'One system for designing every app. Tokens for styles, components that explain themselves, and complete screens that show how it all fits together.',
      'Site.Landing.Workflow.Title': 'The design workflow',
      'Site.Landing.Workflow.Text':
        'Four steps, from colour to shipped screen. Each step has its page.',
      'Site.Landing.Step.Styles.Title': 'Pick the styles',
      'Site.Landing.Step.Styles.Text':
        'Skins, light or dark, text scale, density and colours. Everything comes from theme tokens.',
      'Site.Landing.Step.Elements.Title': 'Start from elements',
      'Site.Landing.Step.Elements.Text':
        'Circle, square, triangle, text and icon. The basic shapes everything else assembles.',
      'Site.Landing.Step.Components.Title': 'Assemble components',
      'Site.Landing.Step.Components.Text':
        'Each component lists its properties, its variants and a live example.',
      'Site.Landing.Step.Screens.Title': 'Check on screens',
      'Site.Landing.Step.Screens.Text':
        'Complete screens, with made-up blueberry farm data, to see the components work together.',
      'Site.Landing.Components.Title': 'Live components',
      'Site.Landing.Components.Text':
        'Try them. Each card is the real component, in the active theme.',
      'Site.Landing.Components.All.Action': 'All components',
      'Site.Landing.Screen.Title': 'A complete screen',
      'Site.Landing.Screen.Text':
        'A dashboard assembled from the same components: indicators, charts and tables. The data is made up (a blueberry farm).',
      'Site.Landing.Screen.All.Action': 'All screens',
      'Site.Landing.Details.Action': 'Details',
      'Site.Landing.Details.For': 'Details for {title}',
      'Site.Landing.Card.Button.Title': 'Button',
      'Site.Landing.Card.Button.What':
        'The main action of a page, always with an icon. Four variants.',
      'Site.Landing.Card.Outline.Title': 'Outline',
      'Site.Landing.Card.Outline.What': 'A pearl border that reacts to your voice.',
      'Site.Landing.Card.Shimmer.Title': 'Shimmer',
      'Site.Landing.Card.Shimmer.What': 'Text that shimmers while work is in progress.',
      'Site.Landing.Card.Glass.Title': 'Glass',
      'Site.Landing.Card.Glass.What': 'A translucent surface, chosen by the theme.',
      'Site.Landing.Card.Popup.Title': 'Popup and blur',
      'Site.Landing.Card.Popup.What': 'A window over the page, with adjustable blur and darkness.',
      'Site.Landing.Card.Menu.Title': 'Menu',
      'Site.Landing.Card.Menu.What': 'A dropdown menu, by mouse or keyboard.',
      'Site.Landing.Card.Particles.Title': 'Particles',
      'Site.Landing.Card.Particles.What': 'One system for every effect.',
      'Site.Landing.Button.Primary': 'Primary',
      'Site.Landing.Button.Secondary': 'Secondary',
      'Site.Landing.Button.Ghost': 'Ghost',
      'Site.Landing.Button.Pearl.On': 'Pearl on',
      'Site.Landing.Button.Pearl.Off': 'Pearl off',
      'Site.Landing.Outline.Label': 'Describe the field photo',
      'Site.Landing.Outline.Placeholder': 'Type or use your voice',
      'Site.Landing.Voice.Start.Label': 'Start voice',
      'Site.Landing.Voice.Stop.Label': 'Stop voice',
      'Site.Landing.Voice.Stop.Action': 'Stop',
      'Site.Landing.Voice.Start.Action': 'Voice',
      'Site.Landing.Shimmer.Working': 'Writing your description',
      'Site.Landing.Shimmer.Done': 'Done',
      'Site.Landing.Shimmer.Finish.Action': 'Finish',
      'Site.Landing.Shimmer.Start.Action': 'Start working',
      'Site.Landing.Glass.Title': 'Photo metadata',
      'Site.Landing.Glass.Text': 'Glass is a theme. Pick the Glass skin to see it on every panel.',
      'Site.Landing.Popup.Text':
        'Popups open over the page and blur what is behind them, in every theme.',
      'Site.Landing.Popup.Open.Action': 'Open a popup',
      'Site.Landing.Popup.Title': 'Photo metadata',
      'Site.Landing.Popup.Body': '12 berry photos described. 3 waiting for you.',
      'Site.Landing.Popup.Later.Action': 'Later',
      'Site.Landing.Popup.Review.Action': 'Review',
      'Site.Landing.Menu.Label': 'Menu',
      'Site.Landing.Menu.First': 'First',
      'Site.Landing.Menu.Second': 'Second',
      'Site.Landing.Particles.Text':
        'Sparkles, confetti, fireflies, bubbles and embers. Local to a box or full screen.',
      'Site.Particles.Title': 'Particles',
      'Site.Particles.Lead':
        'One system for every effect: local to a box or over the whole screen, a burst or a continuous mood. Pick one, then click the stage.',
      'Site.Particles.Amount': 'Amount',
      'Site.Particles.Mood.Stop': 'Stop the mood',
      'Site.Particles.Mood.Start': 'Keep it going',
      'Site.Particles.Screen.Action': 'Over the whole screen',
      'Site.Particles.Screen.Done': 'Done',
      'Site.Motion.Banner.Title': 'Reduced motion is on',
      'Site.Motion.Banner.Text':
        'This demo needs animation. Motion is reduced (by the device, Appearance or economy mode), so the effects will not render properly here.',
    },
  ),
);

export const { useT: useLandingT } = createI18n(landingMessages);
