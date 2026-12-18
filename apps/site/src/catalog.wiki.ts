import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';

/** Strings of the four layer pages (pages.tsx) and the comparison table (Comparisons.tsx). French is the source. */
export const wikiMessages = registerCatalog(
  'site.wiki',
  defineMessages(
    {
      'Site.Layers.Philosophy.Hero.Title': 'Les ordinateurs devraient être nos amis',
      'Site.Layers.Philosophy.Hero.Description':
        'Un seul système de design pour toutes nos applications : simple d’abord, les détails sur demande, jamais dans votre chemin.',
      'Site.Layers.Philosophy.Quote.Label': 'Emplacement de citation, vide pour l’instant',
      'Site.Layers.Philosophy.Quote.Empty': 'Citation à venir',
      'Site.Layers.Philosophy.Principles.Title': 'Principes',
      'Site.Layers.Philosophy.Principles.Friendly.Title': 'Accueillant',
      'Site.Layers.Philosophy.Principles.Friendly.Description':
        'Chaleureux, indulgent, jamais froid ni hostile.',
      'Site.Layers.Philosophy.Principles.Popups.Title': 'Fenêtres superposées',
      'Site.Layers.Philosophy.Principles.Popups.Description':
        'Restez où vous êtes; ouvrez ce qu’il faut par-dessus.',
      'Site.Layers.Philosophy.Principles.Icons.Title': 'Des icônes partout',
      'Site.Layers.Philosophy.Principles.Icons.Description':
        'Chaque bouton et chaque liste déroulante en porte une.',
      'Site.Layers.Philosophy.Principles.Shape.Title': 'À votre image',
      'Site.Layers.Philosophy.Principles.Shape.Description':
        'Thèmes, échelle, langue, raccourcis, unités.',
      'Site.Layers.Philosophy.Principles.Resize.Title': 'Redimensionnable partout',
      'Site.Layers.Philosophy.Principles.Resize.Description':
        'Chaque section d’une page se redimensionne : glissez le séparateur ou utilisez les flèches.',
      'Site.Layers.Philosophy.Principles.Font.Title': 'Lexend par défaut',
      'Site.Layers.Philosophy.Principles.Font.Description':
        'Lexend est la police par défaut : accueillante, facile à lire, conçue pour la vitesse de lecture.',
      'Site.Layers.Philosophy.Principles.Performance.Title': 'Performance adaptative',
      'Site.Layers.Philosophy.Principles.Performance.Description':
        'L’application repère un appareil en difficulté et passe en mode économie (icône pile et feuille) : moins d’animations, 3D plus légère. Vous pouvez toujours le modifier.',
      'Site.Layers.Elements.Hero.Description':
        'Le point est la seule chose qui existe. Tout le reste en est façonné.',
      'Site.Layers.Elements.Shapes.Circle.Title': 'Cercle : le point',
      'Site.Layers.Elements.Shapes.Circle.Description':
        'La première forme. Une personne, un objet, un état, un commencement.',
      'Site.Layers.Elements.Shapes.Square.Title': 'Carré : le contenu',
      'Site.Layers.Elements.Shapes.Square.Description':
        'Contient les choses : cartes, panneaux, fenêtres, cellules.',
      'Site.Layers.Elements.Shapes.Triangle.Title': 'Triangle : la direction',
      'Site.Layers.Elements.Shapes.Triangle.Description':
        'Flèches, avertissements, lecture, déploiement et repli.',
      'Site.Layers.Elements.Shapes.Text.Title': 'Texte',
      'Site.Layers.Elements.Shapes.Text.Description':
        'Étiquettes et sens, toujours lisibles, toujours traduisibles.',
      'Site.Layers.Elements.Shapes.Icon.Title': 'Icône',
      'Site.Layers.Elements.Shapes.Icon.Description':
        'Une petite image qui parle en premier. Provient de vvd-icons.',
      'Site.Layers.Elements.Spinners.Title': 'Indicateurs de chargement',
      'Site.Layers.Elements.Skeletons.Title': 'Squelettes de chargement',
      'Site.Layers.Components.Hero.Description':
        'Boutons, listes déroulantes, champs, menus : des éléments combinés pour un seul rôle. En direct depuis @blue-design/ui.',
      'Site.Layers.Components.Buttons.Primary.Action': 'Principal',
      'Site.Layers.Components.Buttons.Secondary.Action': 'Secondaire',
      'Site.Layers.Components.Buttons.Ghost.Action': 'Fantôme',
      'Site.Layers.Components.Buttons.Danger.Action': 'Danger',
      'Site.Layers.Components.Dropdown.Label': 'Liste déroulante',
      'Site.Layers.Components.Dropdown.First.Label': 'Premier',
      'Site.Layers.Components.Dropdown.Second.Label': 'Deuxième',
      'Site.Layers.Components.Input.Label': 'Champ',
      'Site.Layers.Components.Input.Placeholder': 'Écrivez ici',
      'Site.Layers.Components.Popups.Title': 'Bonnes pratiques : fenêtres superposées',
      'Site.Layers.Components.Popups.Primary.Description':
        'L’action principale est à droite, en dernier. Annuler et les actions secondaires vont à sa gauche.',
      'Site.Layers.Components.Popups.Close.Description':
        'Le bouton de fermeture est à la même distance du bord droit que le titre l’est du bord gauche.',
      'Site.Layers.Components.Popups.Spacing.Description':
        'Au moins 24 px d’espace entre le contenu et les boutons d’action.',
      'Site.Layers.Components.Popups.Header.Description':
        'Titre à gauche, bouton de fermeture à droite, sur une seule rangée.',
      'Site.Layers.Components.Popups.Dismiss.Description':
        'Échap, l’arrière-plan et le bouton de fermeture la ferment tous. Le focus reste à l’intérieur et revient à ce qui l’a ouverte.',
      'Site.Layers.Components.Popups.Prefer.Description':
        'Préférez une fenêtre superposée à un changement de page : la personne garde sa place.',
      'Site.Layers.Components.Popups.Destructive.Description':
        'Une action destructive nomme exactement ce qui sera retiré.',
      'Site.Layers.Components.Popups.Backdrop.Description':
        'Le flou et l’obscurité de l’arrière-plan sont au choix de la personne, avec des curseurs et une réinitialisation.',
      'Site.Layers.Components.Popups.Phone.Description':
        'Sur téléphone, elle devient une feuille du bas avec des actions pleine largeur, accessibles du pouce.',
      'Site.Layers.Components.Demo.Action':
        'Chaque composant et le moteur de synchronisation fonctionnent dans la démo.',
      'Site.Layers.Systems.Hero.Description':
        'Des groupes de composants, ou des groupes de systèmes : réglages, recherche, sauvegardes, historique, toute la coque de l’application.',
      'Site.Layers.Roadmap.Loading': 'Chargement',
      'Site.Layers.Roadmap.Error': 'La feuille de route ne s’est pas chargée.',
      'Site.Comparisons.Hero.Description':
        'Blue Design à côté de shadcn/ui, MUI, Chakra UI et Ant Design.',
      'Site.Comparisons.Systems.BlueDesign.Description':
        'Le nôtre : jetons, composants, systèmes, wiki et concepteur au même endroit.',
      'Site.Comparisons.Systems.Shadcn.Description':
        'Composants à copier-coller sur Radix et Tailwind, que vous possédez et modifiez.',
      'Site.Comparisons.Systems.Mui.Description':
        'Composants Material Design tirés de npm, avec un système de thèmes poussé.',
      'Site.Comparisons.Systems.Chakra.Description':
        'Composants React accessibles, stylisés par des propriétés et un thème.',
      'Site.Comparisons.Systems.Antd.Description':
        'Vaste ensemble d’entreprise avec les langues intégrées et des vues de données denses.',
      'Site.Comparisons.Table.Title':
        'Comparaison des fonctions de Blue Design et de quatre systèmes de design courants',
      'Site.Comparisons.Table.Feature.Label': 'Fonction',
      'Site.Comparisons.Table.Note.Description':
        'En partie signifie un paquet séparé ou une chose que vous bâtissez vous-même. Compilé à partir de la documentation publique de chaque projet le 2026-12-17; vérifiez-la avant de citer.',
      'Site.Comparisons.Level.Yes.Label': 'Oui',
      'Site.Comparisons.Level.Part.Label': 'En partie',
      'Site.Comparisons.Level.No.Label': 'Non',
      'Site.Comparisons.Features.LightDark.Label': 'Clair et sombre',
      'Site.Comparisons.Features.Skins.Label': 'Plusieurs habillages, changés en direct',
      'Site.Comparisons.Features.Locales.Label': 'Français et anglais intégrés',
      'Site.Comparisons.Features.ContextMenus.Label': 'Menus du clic droit',
      'Site.Comparisons.Features.Resizable.Label':
        'Sections redimensionnables qui gardent leur taille',
      'Site.Comparisons.Features.Charts.Label': 'Graphiques',
      'Site.Comparisons.Features.ThreeD.Label': 'Scènes 3D',
      'Site.Comparisons.Features.Economy.Label': 'Mode économie sur les appareils faibles',
      'Site.Comparisons.Features.Offline.Label': 'Couche de données hors ligne d’abord',
      'Site.Comparisons.Features.Scrollbars.Label': 'Barres de défilement au thème',
      'Site.Comparisons.Features.LinkPreview.Label': 'Aide à l’aperçu de lien',
      'Site.Comparisons.Features.Builder.Label': 'Wiki et concepteur glisser-déposer',
      'Site.Comparisons.Features.Source.Label': 'Vous possédez le code source des composants',
      'Site.Comparisons.Features.Ecosystem.Label': 'Écosystème et documentation matures',
      'Site.Comparisons.Pick.Title': 'Quand choisir lequel',
      'Site.Comparisons.Pick.BlueDesign.Description':
        'Vous bâtissez plusieurs applications Assembly Point qui doivent se ressembler et se comporter pareil, en français et en anglais, sur téléphone et appareils faibles.',
      'Site.Comparisons.Pick.Shadcn.Description':
        'Vous voulez le code source dans votre dépôt, une seule application, et la liberté totale de réécrire n’importe quel composant.',
      'Site.Comparisons.Pick.Mui.Description':
        'Material Design est le style voulu, ou vous avez besoin de sa grille de données et de ses sélecteurs de date.',
      'Site.Comparisons.Pick.Chakra.Description':
        'Vous aimez le style par propriétés et voulez des valeurs par défaut accessibles rapidement.',
      'Site.Comparisons.Pick.Antd.Description':
        'Vous livrez des outils d’administration denses et voulez des formulaires, des tableaux et des langues prêts à l’emploi.',
      'Site.Comparisons.Behind.Title': 'Là où Blue Design accuse du retard',
      'Site.Comparisons.Behind.Scope.Description':
        'Moins de composants que MUI ou Ant Design, et pas de grille de données à leur niveau.',
      'Site.Comparisons.Behind.Age.Description':
        'Plus jeune : moins d’utilisateurs, moins d’exemples tiers, moins d’épreuves du terrain.',
      'Site.Comparisons.Behind.Source.Description':
        'Les composants vivent dans des paquets partagés : vous ne pouvez pas en modifier un sur place comme le permet shadcn/ui.',
      'Site.Comparisons.Behind.Accessibility.Description':
        'L’accessibilité est vérifiée par nous, pas par une grande communauté.',
    },
    {
      'Site.Layers.Philosophy.Hero.Title': 'Computers should be our friends',
      'Site.Layers.Philosophy.Hero.Description':
        'One design system for every app we make: simple first, detail on demand, never in your way.',
      'Site.Layers.Philosophy.Quote.Label': 'Quote slot, empty for now',
      'Site.Layers.Philosophy.Quote.Empty': 'Quote coming',
      'Site.Layers.Philosophy.Principles.Title': 'Principles',
      'Site.Layers.Philosophy.Principles.Friendly.Title': 'Friendly',
      'Site.Layers.Philosophy.Principles.Friendly.Description':
        'Warm, forgiving, never cold or hostile.',
      'Site.Layers.Philosophy.Principles.Popups.Title': 'Popups over page changes',
      'Site.Layers.Philosophy.Principles.Popups.Description':
        'Stay where you are; open things on top.',
      'Site.Layers.Philosophy.Principles.Icons.Title': 'Icons everywhere',
      'Site.Layers.Philosophy.Principles.Icons.Description':
        'Every button and dropdown carries one.',
      'Site.Layers.Philosophy.Principles.Shape.Title': 'Yours to shape',
      'Site.Layers.Philosophy.Principles.Shape.Description':
        'Themes, scale, language, shortcuts, units.',
      'Site.Layers.Philosophy.Principles.Resize.Title': 'Resizable everywhere',
      'Site.Layers.Philosophy.Principles.Resize.Description':
        'Every section on a page can be resized: drag the divider, or use the arrow keys.',
      'Site.Layers.Philosophy.Principles.Font.Title': 'Lexend by default',
      'Site.Layers.Philosophy.Principles.Font.Description':
        'Lexend is the default font: friendly, easy to read, made for reading speed.',
      'Site.Layers.Philosophy.Principles.Performance.Title': 'Adaptive performance',
      'Site.Layers.Philosophy.Principles.Performance.Description':
        'The app notices a struggling device and switches to economy mode (battery and leaf icon): fewer animations, lighter 3D. You can always override it.',
      'Site.Layers.Elements.Hero.Description':
        'The point is the only thing there ever is. Everything else is shaped from it.',
      'Site.Layers.Elements.Shapes.Circle.Title': 'Circle: the point',
      'Site.Layers.Elements.Shapes.Circle.Description':
        'The first shape. A person, an item, a status, a beginning.',
      'Site.Layers.Elements.Shapes.Square.Title': 'Square: content',
      'Site.Layers.Elements.Shapes.Square.Description':
        'Holds things: cards, panels, windows, cells.',
      'Site.Layers.Elements.Shapes.Triangle.Title': 'Triangle: direction',
      'Site.Layers.Elements.Shapes.Triangle.Description':
        'Arrows, warnings, play, expand and collapse.',
      'Site.Layers.Elements.Shapes.Text.Title': 'Text',
      'Site.Layers.Elements.Shapes.Text.Description':
        'Labels and meaning, always legible, always translatable.',
      'Site.Layers.Elements.Shapes.Icon.Title': 'Icon',
      'Site.Layers.Elements.Shapes.Icon.Description':
        'A tiny picture that speaks first. From vvd-icons.',
      'Site.Layers.Elements.Spinners.Title': 'Spinners',
      'Site.Layers.Elements.Skeletons.Title': 'Skeletons',
      'Site.Layers.Components.Hero.Description':
        'Buttons, dropdowns, inputs, menus: elements combined into one job. Live from @blue-design/ui.',
      'Site.Layers.Components.Buttons.Primary.Action': 'Primary',
      'Site.Layers.Components.Buttons.Secondary.Action': 'Secondary',
      'Site.Layers.Components.Buttons.Ghost.Action': 'Ghost',
      'Site.Layers.Components.Buttons.Danger.Action': 'Danger',
      'Site.Layers.Components.Dropdown.Label': 'Dropdown',
      'Site.Layers.Components.Dropdown.First.Label': 'First',
      'Site.Layers.Components.Dropdown.Second.Label': 'Second',
      'Site.Layers.Components.Input.Label': 'Input',
      'Site.Layers.Components.Input.Placeholder': 'Type here',
      'Site.Layers.Components.Popups.Title': 'Good practices: popups',
      'Site.Layers.Components.Popups.Primary.Description':
        'The primary action sits on the right, last. Cancel and secondary actions go to its left.',
      'Site.Layers.Components.Popups.Close.Description':
        'The close button is the same distance from the right edge as the title is from the left edge.',
      'Site.Layers.Components.Popups.Spacing.Description':
        'At least 24 px of space between the content and the action buttons.',
      'Site.Layers.Components.Popups.Header.Description':
        'Title on the left, close button on the right, one row.',
      'Site.Layers.Components.Popups.Dismiss.Description':
        'Escape, the backdrop and the close button all dismiss it. Focus is trapped inside and returns to what opened it.',
      'Site.Layers.Components.Popups.Prefer.Description':
        'Prefer a popup to a page change: the person keeps their place.',
      'Site.Layers.Components.Popups.Destructive.Description':
        'A destructive action names exactly what will be removed.',
      'Site.Layers.Components.Popups.Backdrop.Description':
        'Background blur and darkness are the person’s choice, with sliders and a reset.',
      'Site.Layers.Components.Popups.Phone.Description':
        'On phones it becomes a bottom sheet with full-width, thumb-reachable actions.',
      'Site.Layers.Components.Demo.Action': 'Every component and the sync engine run in the demo.',
      'Site.Layers.Systems.Hero.Description':
        'Groups of components, or groups of systems: settings, search, saves, history, the full app shell.',
      'Site.Layers.Roadmap.Loading': 'Loading',
      'Site.Layers.Roadmap.Error': 'Could not load the roadmap.',
      'Site.Comparisons.Hero.Description':
        'Blue Design next to shadcn/ui, MUI, Chakra UI and Ant Design.',
      'Site.Comparisons.Systems.BlueDesign.Description':
        'Our own: tokens, components, systems, wiki and builder in one place.',
      'Site.Comparisons.Systems.Shadcn.Description':
        'Copy-paste components on Radix and Tailwind that you own and edit.',
      'Site.Comparisons.Systems.Mui.Description':
        'Material Design components from npm, with a deep theme system.',
      'Site.Comparisons.Systems.Chakra.Description':
        'Accessible React components styled with props and a theme.',
      'Site.Comparisons.Systems.Antd.Description':
        'Large enterprise set with built-in locales and dense data views.',
      'Site.Comparisons.Table.Title':
        'Feature comparison of Blue Design and four common design systems',
      'Site.Comparisons.Table.Feature.Label': 'Feature',
      'Site.Comparisons.Table.Note.Description':
        'Partly means a separate package or something you build yourself. Compiled from each project’s public docs on 2026-12-17: check them before quoting.',
      'Site.Comparisons.Level.Yes.Label': 'Yes',
      'Site.Comparisons.Level.Part.Label': 'Partly',
      'Site.Comparisons.Level.No.Label': 'No',
      'Site.Comparisons.Features.LightDark.Label': 'Light and dark',
      'Site.Comparisons.Features.Skins.Label': 'Several skins, switched live',
      'Site.Comparisons.Features.Locales.Label': 'French and English built in',
      'Site.Comparisons.Features.ContextMenus.Label': 'Right-click menus',
      'Site.Comparisons.Features.Resizable.Label': 'Resizable sections that remember their size',
      'Site.Comparisons.Features.Charts.Label': 'Charts',
      'Site.Comparisons.Features.ThreeD.Label': '3D scenes',
      'Site.Comparisons.Features.Economy.Label': 'Economy mode on weak devices',
      'Site.Comparisons.Features.Offline.Label': 'Offline-first data layer',
      'Site.Comparisons.Features.Scrollbars.Label': 'Themed scrollbars',
      'Site.Comparisons.Features.LinkPreview.Label': 'Link-preview helper',
      'Site.Comparisons.Features.Builder.Label': 'Wiki and drag-and-drop builder',
      'Site.Comparisons.Features.Source.Label': 'You own the component source',
      'Site.Comparisons.Features.Ecosystem.Label': 'Mature ecosystem and docs',
      'Site.Comparisons.Pick.Title': 'When to pick which',
      'Site.Comparisons.Pick.BlueDesign.Description':
        'You build several Assembly Point apps that must look and behave alike, in French and English, on phones and weak devices.',
      'Site.Comparisons.Pick.Shadcn.Description':
        'You want the source in your repo, one app, and full freedom to rewrite any component.',
      'Site.Comparisons.Pick.Mui.Description':
        'Material Design is the look you want, or you need its data grid and date pickers.',
      'Site.Comparisons.Pick.Chakra.Description':
        'You like styling with props and want accessible defaults quickly.',
      'Site.Comparisons.Pick.Antd.Description':
        'You ship dense admin tools and want forms, tables and locales ready.',
      'Site.Comparisons.Behind.Title': 'Where Blue Design is behind',
      'Site.Comparisons.Behind.Scope.Description':
        'Fewer components than MUI or Ant Design, and no data grid at their level.',
      'Site.Comparisons.Behind.Age.Description':
        'Younger: fewer users, fewer third-party examples, less battle testing.',
      'Site.Comparisons.Behind.Source.Description':
        'Components live in shared packages, so you cannot edit one in place the way shadcn/ui allows.',
      'Site.Comparisons.Behind.Accessibility.Description':
        'Accessibility is checked by us, not by a large community.',
    },
  ),
);

export type WikiKey = keyof typeof wikiMessages.fr;

export const { useT: useWikiT } = createI18n(wikiMessages);
