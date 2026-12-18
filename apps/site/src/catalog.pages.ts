import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';

/** Wiki pages: audio, component gallery, roadmap, systems, status, 404 and URL structure. French is the source. */
export const pagesMessages = registerCatalog(
  'site.pages',
  defineMessages(
    {
      'Site.Audio.Description':
        'Les sons sont des événements. Votre application dit ce qui s’est passé, et la bibliothèque audio décide de leur son : générés à la volée ou tirés de fichiers échantillons, par un seul mélangeur.',
      'Site.Audio.Soundboard.Title': 'Table de sons',
      'Site.Audio.Try.Title': 'Essayez',
      'Site.Audio.Use.Title': 'Utilisation',
      'Site.Audio.Mixer.Title': 'Mélangeur',
      'Site.Audio.Mixer.Description':
        'Les curseurs suivent une courbe au carré pour une réponse uniforme. L’égaliseur a des bandes grave, médium et aigu (±12 dB) et des préréglages. La réverbération a un mixage et une taille de pièce. Tout est mémorisé par appareil.',
      'Site.Audio.Generated.Title': 'Générés ou échantillons',
      'Site.Audio.Generated.Description':
        'Un son peut avoir une fonction de synthèse, des fichiers échantillons, ou les deux. Le commutateur de source des effets choisit lequel joue, et un son qui n’en a qu’un utilise toujours celui-là. La musique fonctionne de la même façon : motifs générés en direct, ou boucle échantillonnée avec son tempo.',
      'Site.Audio.Sync.Title': 'Synchronisation rythmique',
      'Site.Audio.Sync.Description':
        'Une seule horloge de temps mène la musique, le métronome et les effets. Avec la synchronisation activée (1/16, 1/8, 1/4 ou mesure), les effets attendent la prochaine ligne de la grille, pour que les rebonds ou les clics tombent sur le temps. La musique commence toujours sur une ligne de mesure.',
      'Site.Audio.Events.Title': 'Événements',
      'Site.Audio.Notes.Title': 'Bon à savoir',
      'Site.Audio.Notes.Description':
        'Les navigateurs ne démarrent l’audio qu’après un clic ou une touche, donc le premier son attend l’un des deux. La narration utilise la voix de synthèse du navigateur, qui ne passe pas par l’égaliseur ni la réverbération ; les clips narratifs enregistrés, eux, le peuvent.',
      'Site.Audio.Demo.Label': 'Démo complète :',
      'Site.Audio.Bus.Main.Name': 'Principal',
      'Site.Audio.Bus.Main.Text': 'Le fader général, après tout le reste.',
      'Site.Audio.Bus.Sfx.Name': 'Effets',
      'Site.Audio.Bus.Sfx.Text': 'Clics, défilements, rebonds : chaque effet sonore.',
      'Site.Audio.Bus.Music.Name': 'Musique',
      'Site.Audio.Bus.Music.Text':
        'Musique générée (Chill, Ambient, Pulse) ou boucle échantillonnée.',
      'Site.Audio.Bus.Narrator.Name': 'Narrateur',
      'Site.Audio.Bus.Narrator.Text':
        'Phrases parlées. Les effets et la musique baissent pendant qu’il parle.',
      'Site.Audio.Event.Ui.Text':
        'Depuis attachDom() : boutons, liens, interrupteurs et cases à cocher.',
      'Site.Audio.Event.Scroll.Text':
        'Un tic à chaque 90 px défilés, plus fort quand on défile vite.',
      'Site.Audio.Event.Type.Text': 'Touches tapées dans un champ de saisie ou une zone de texte.',
      'Site.Audio.Event.Notify.Text': 'À émettre depuis les avis et les notifications.',
      'Site.Audio.Event.Beat.Text':
        'À chaque temps pendant que la musique ou le métronome joue : beat, bar et beatInBar.',
      'Site.Audio.Event.Custom.Text':
        'engine.map("your:event", "sound") joue n’importe quel son pour n’importe quel événement.',
      'Site.Gallery.Controls.Title': 'Plus de contrôles, en direct',
      'Site.Gallery.Switch.Label': 'Interrupteur',
      'Site.Gallery.Slider.Label': 'Curseur',
      'Site.Gallery.Popup.Open.Action': 'Ouvrir une fenêtre',
      'Site.Gallery.Popup.Title': 'Une fenêtre',
      'Site.Gallery.Popup.Description': 'L’action principale est la dernière, à droite.',
      'Site.Gallery.Popup.Cancel.Action': 'Annuler',
      'Site.Gallery.Packages.Title': 'Où vit chaque composant',
      'Site.Gallery.Ui.What':
        'Bouton, liste déroulante, champ, interrupteur, curseur, fenêtre, panneau latéral, panneaux redimensionnables, fil d’Ariane, barre de progression, écran de démarrage avec étapes, verre, zone de dépôt de fichiers',
      'Site.Gallery.Demo.Action': 'Lancer dans la démo',
      'Site.Roadmap.Updated.Description': 'Mise à jour : {date}',
      'Site.Roadmap.Load.Error': 'La feuille de route ne s’est pas chargée.',
      'Site.Roadmap.Filter.All.Label': 'Tout',
      'Site.Roadmap.Progress.Title': 'Progression',
      'Site.Roadmap.Doing.Title': 'En cours',
      'Site.Roadmap.Next.Title': 'Prochain',
      'Site.Roadmap.Later.Title': 'Plus tard',
      'Site.Roadmap.Done.Title': 'Terminé',
      'Site.Systems.Description':
        'Des groupes de composants, ou des groupes de systèmes : réglages, recherche, sauvegardes, historique, la coque complète de l’application.',
      'Site.Systems.Load.Error': 'La feuille de route ne s’est pas chargée.',
      'Site.Systems.Overall.Title': 'Global {pct} %',
      'Site.Systems.Counts.Description':
        '{done, plural, one {# terminé} other {# terminés}}, {doing} en cours, {todo} à faire',
      'Site.Systems.Progress.Label': 'Progression globale',
      'Site.Systems.Group.Progress.Label': 'Progression de {group}',
      'Site.Systems.Group.Systems.Title': 'Systèmes',
      'Site.Systems.Group.Shell.Title': 'Coque de l’application',
      'Site.Systems.ExpandAll.Action': 'Tout déplier',
      'Site.Systems.CollapseAll.Action': 'Tout replier',
      'Site.Status.Description': 'Ce qui tourne en ce moment.',
      'Site.Status.Build.Description': 'build {sha} · {date} UTC',
      'Site.Status.Api.Label': 'API (Worker)',
      'Site.Status.Database.Label': 'Base de données (D1)',
      'Site.Status.Cache.Label': 'Cache (KV)',
      'Site.Status.Checking.State': 'Vérification',
      'Site.Status.Working.State': 'Fonctionne',
      'Site.NotFound.Title': 'Cette page n’existe pas',
      'Site.NotFound.Path.Description': 'Rien à l’adresse {path}.',
      'Site.NotFound.Guess.Description': 'Vouliez-vous dire :',
      'Site.NotFound.Fallback.Description': 'Essayez l’une de ces pages :',
      'Site.Urls.Description':
        'Un bon site est un arbre qu’on peut deviner. Cliquez sur un chemin pour voir ce qui s’y trouve.',
      'Site.Urls.Tree.Label': 'Arbre d’URL recommandé',
      'Site.Urls.Rules.Title': 'Règles pour chaque application',
      'Site.Urls.Rule1':
        'Chemins réels, jamais #. Chaque page, onglet, filtre et élément ouvert a sa propre URL.',
      'Site.Urls.Rule2':
        'Mots en minuscules séparés par des traits d’union. Court, lisible, stable.',
      'Site.Urls.Rule3':
        'Une URL canonique par page. Une page renommée garde une redirection permanente.',
      'Site.Urls.Rule4':
        'Les URL inconnues renvoient un vrai statut 404, avec une page qui suggère le bon endroit.',
      'Site.Urls.Rule5':
        'Langue par ?lang=fr ou en, avec la langue du navigateur par défaut. Même chemin dans les deux langues.',
      'Site.Urls.Rule6':
        'Le chemin de base appartient à l’application. Ne jamais toucher une autre application ni la zone partagée.',
      'Site.Urls.Rule7':
        'Chaque page publique a un titre « Nom de l’application · Page », une description et une image de partage.',
      'Site.Urls.Node.Root.Why':
        'Page d’accueil : ce qu’est l’application, une action principale, un lien vers l’application.',
      'Site.Urls.Node.Root.Rule1': 'Balises og: et twitter: riches, avec une image de 1200x630.',
      'Site.Urls.Node.Root.Rule2': 'Ne redirige jamais un premier visiteur ailleurs.',
      'Site.Urls.Node.App.Why':
        'L’application elle-même. Chaque vue, onglet, filtre et élément ouvert a son adresse, donc un lien la restaure.',
      'Site.Urls.Node.App.Rule1':
        'L’état va dans le chemin ou la requête : /app/projects/42?tab=history&q=roof.',
      'Site.Urls.Node.App.Rule2':
        'Les fenêtres et les volets d’inspection sont aussi dans l’URL (?open=42).',
      'Site.Urls.Node.AppSection.Why': 'Une page par grande section (calendrier, tableau, carte).',
      'Site.Urls.Node.AppItem.Why':
        'Un élément. Partageable, et l’aperçu du lien affiche sa propre carte.',
      'Site.Urls.Node.Blog.Why':
        'Nouvelles, notes de version et tutoriels. Chaque application devrait en avoir un : il explique le produit, nourrit les moteurs de recherche et donne une raison de revenir.',
      'Site.Urls.Node.Blog.Rule1':
        'Du plus récent au plus ancien, un billet par URL, un court résumé dans la liste.',
      'Site.Urls.Node.Blog.Rule2': 'Chaque billet a sa propre og:image et sa propre description.',
      'Site.Urls.Node.BlogSlug.Why':
        'Un billet. Mots en minuscules reliés par des traits d’union, sans date dans le segment.',
      'Site.Urls.Node.BlogTag.Why': 'Les billets d’un même sujet.',
      'Site.Urls.Node.BlogRss.Why':
        'Flux pour les lecteurs et pour le bandeau « quoi de neuf » de l’application.',
      'Site.Urls.Node.Wiki.Why':
        'Le guide d’utilisation : comment se servir de l’application, écrit pour les gens.',
      'Site.Urls.Node.WikiTopic.Why':
        'Une tâche ou un concept par page, relié depuis l’application par une icône d’aide.',
      'Site.Urls.Node.Docs.Why':
        'La documentation développeur : comment l’application fonctionne sous le capot.',
      'Site.Urls.Node.DocsArchitecture.Why': 'Couches, flux de données, stockage, synchronisation.',
      'Site.Urls.Node.DocsApi.Why': 'Guide humain de l’API, à côté de la référence générée.',
      'Site.Urls.Node.DocsContributing.Why': 'Comment l’exécuter, la tester et la livrer.',
      'Site.Urls.Node.Search.Why':
        'Page des résultats de recherche globale. Ctrl+K ouvre la même recherche en fenêtre.',
      'Site.Urls.Node.Search.Rule1': '/search?q=terme est une vraie URL, qu’on peut partager.',
      'Site.Urls.Node.Roadmap.Why': 'Ce qui est prévu et ce qui est en cours, avec des votes.',
      'Site.Urls.Node.Roadmap.Rule1':
        'Les votes sont liés à un utilisateur connecté ou à un identifiant émis par le serveur, jamais à un en-tête envoyé par le client.',
      'Site.Urls.Node.Changelog.Why': 'Chaque changement, en clair, du plus récent au plus ancien.',
      'Site.Urls.Node.Status.Why':
        'Est-ce que ça fonctionne ? Services propres et tiers, avec une phrase de verdict.',
      'Site.Urls.Node.Tests.Why':
        'Résultats des tests visibles : réussis et échoués, avec le build sur lequel ils ont tourné.',
      'Site.Urls.Node.Settings.Why':
        'Préférences et compte. S’ouvre en fenêtre par-dessus l’application quand c’est possible ; l’URL fonctionne aussi seule.',
      'Site.Urls.Node.SettingsAppearance.Why':
        'Thème, clair ou sombre, filtre jaune, échelle de l’interface, unités.',
      'Site.Urls.Node.SettingsLanguage.Why': 'Français ou anglais.',
      'Site.Urls.Node.SettingsAudio.Why':
        'Musique et effets sonores : activés ou non, avec un curseur de volume pour chacun.',
      'Site.Urls.Node.SettingsShortcuts.Why': 'Raccourcis clavier réassignables.',
      'Site.Urls.Node.SettingsSecurity.Why': 'Compte, sessions et appareils, déconnexion partout.',
      'Site.Urls.Node.SettingsData.Why':
        'Exporter toutes mes données, supprimer toutes mes données, cibles de sauvegarde.',
      'Site.Urls.Node.SettingsAbout.Why':
        'Version et heure du build, vérification des mises à jour, crédits, licences.',
      'Site.Urls.Node.About.Why': 'Qui l’a fait, et pourquoi.',
      'Site.Urls.Node.AboutCredits.Why': 'Personnes, outils et ressources.',
      'Site.Urls.Node.AboutBrand.Why': 'Logo, couleurs et fichiers SVG et PNG téléchargeables.',
      'Site.Urls.Node.AboutLicenses.Why': 'La licence de cette application et les avis des tiers.',
      'Site.Urls.Node.Privacy.Why': 'Ce qui est conservé, et pourquoi.',
      'Site.Urls.Node.Terms.Why': 'Conditions d’utilisation.',
      'Site.Urls.Node.Api.Why': 'L’API Worker, sur la même origine, donc aucun CORS à gérer.',
      'Site.Urls.Node.ApiHealth.Why': 'Vérification légère pour les moniteurs.',
      'Site.Urls.Node.ApiDocs.Why':
        'Référence interactive (Scalar), générée à partir de la spécification OpenAPI.',
      'Site.Urls.Node.ApiOpenapi.Why': 'La spécification elle-même.',
      'Site.Urls.Node.OgImage.Why': 'Cartes de partage générées pour les aperçus de liens.',
      'Site.Urls.Node.Sitemap.Why': 'Chaque URL publique, pour les moteurs de recherche.',
      'Site.Urls.Node.Robots.Why': 'Ce que les robots d’indexation peuvent lire.',
    },
    {
      'Site.Audio.Description':
        'Sounds are events. Your app says what happened, and the audio library decides what it sounds like: generated on the fly or from sample files, through one mixer.',
      'Site.Audio.Soundboard.Title': 'Soundboard',
      'Site.Audio.Try.Title': 'Try it',
      'Site.Audio.Use.Title': 'Use it',
      'Site.Audio.Mixer.Title': 'Mixer',
      'Site.Audio.Mixer.Description':
        'Faders use a squared curve so they feel even. EQ has low, mid and high bands (±12 dB) and presets. Reverb has a mix and a room size. Everything is remembered per device.',
      'Site.Audio.Generated.Title': 'Generated or samples',
      'Site.Audio.Generated.Description':
        'A sound can have a synth function, sample files, or both. The SFX source switch picks which one plays, and a sound that only has one always uses it. Music works the same way: patterns generated live, or a looping sample with its tempo.',
      'Site.Audio.Sync.Title': 'Rhythm sync',
      'Site.Audio.Sync.Description':
        'One beat clock drives the music, the metronome and the effects. With sync on (1/16, 1/8, 1/4 or bar), effects wait for the next grid line, so bouncing balls or clicks land on the beat. Music always starts on a bar line.',
      'Site.Audio.Events.Title': 'Events',
      'Site.Audio.Notes.Title': 'Good to know',
      'Site.Audio.Notes.Description':
        'Browsers start audio only after a click or key press, so the first sound waits for one. The narrator uses the browser’s speech voice, which cannot go through the EQ or reverb; recorded narration clips can.',
      'Site.Audio.Demo.Label': 'Full demo:',
      'Site.Audio.Bus.Main.Name': 'Main',
      'Site.Audio.Bus.Main.Text': 'The master fader after everything else.',
      'Site.Audio.Bus.Sfx.Name': 'SFX',
      'Site.Audio.Bus.Sfx.Text': 'Clicks, scrolls, bounces: every sound effect.',
      'Site.Audio.Bus.Music.Name': 'Music',
      'Site.Audio.Bus.Music.Text': 'Generated music (Chill, Ambient, Pulse) or a looping sample.',
      'Site.Audio.Bus.Narrator.Name': 'Narrator',
      'Site.Audio.Bus.Narrator.Text': 'Spoken lines. SFX and music duck while it speaks.',
      'Site.Audio.Event.Ui.Text': 'From attachDom(): buttons, links, switches and checkboxes.',
      'Site.Audio.Event.Scroll.Text': 'One tick every 90 px scrolled, louder when you scroll fast.',
      'Site.Audio.Event.Type.Text': 'Keys typed in an input or textarea.',
      'Site.Audio.Event.Notify.Text': 'Emit these from toasts and notifications.',
      'Site.Audio.Event.Beat.Text':
        'Every beat while music or the metronome runs: beat, bar and beatInBar.',
      'Site.Audio.Event.Custom.Text':
        'engine.map("your:event", "sound") plays any sound for any event.',
      'Site.Gallery.Controls.Title': 'More controls, live',
      'Site.Gallery.Switch.Label': 'Switch',
      'Site.Gallery.Slider.Label': 'Slider',
      'Site.Gallery.Popup.Open.Action': 'Open a popup',
      'Site.Gallery.Popup.Title': 'A popup',
      'Site.Gallery.Popup.Description': 'The primary action is last, on the right.',
      'Site.Gallery.Popup.Cancel.Action': 'Cancel',
      'Site.Gallery.Packages.Title': 'Where each component lives',
      'Site.Gallery.Demo.Action': 'Run it in the demo',
      'Site.Gallery.Ui.What':
        'Button, Dropdown, Input, Switch, Slider, Dialog, SidePanel, SplitPane, Breadcrumbs, Spinner, Splash screen with loading steps, Glass, file drop zone',
      'Site.Roadmap.Updated.Description': 'Updated {date}',
      'Site.Roadmap.Load.Error': 'The roadmap did not load.',
      'Site.Roadmap.Filter.All.Label': 'All',
      'Site.Roadmap.Progress.Title': 'Progress',
      'Site.Roadmap.Doing.Title': 'In progress',
      'Site.Roadmap.Next.Title': 'Next',
      'Site.Roadmap.Later.Title': 'Later',
      'Site.Roadmap.Done.Title': 'Done',
      'Site.Systems.Description':
        'Groups of components, or groups of systems: settings, search, saves, history, the full app shell.',
      'Site.Systems.Load.Error': 'Could not load the roadmap.',
      'Site.Systems.Overall.Title': 'Overall {pct}%',
      'Site.Systems.Counts.Description': '{done} done, {doing} in progress, {todo} to do',
      'Site.Systems.Progress.Label': 'Overall progress',
      'Site.Systems.Group.Progress.Label': '{group} progress',
      'Site.Systems.Group.Systems.Title': 'Systems',
      'Site.Systems.Group.Shell.Title': 'App shell',
      'Site.Systems.ExpandAll.Action': 'Expand all',
      'Site.Systems.CollapseAll.Action': 'Collapse all',
      'Site.Status.Description': 'What is running right now.',
      'Site.Status.Build.Description': 'build {sha} · {date} UTC',
      'Site.Status.Api.Label': 'API (Worker)',
      'Site.Status.Database.Label': 'Database (D1)',
      'Site.Status.Cache.Label': 'Cache (KV)',
      'Site.Status.Checking.State': 'Checking',
      'Site.Status.Working.State': 'Working',
      'Site.NotFound.Title': 'This page does not exist',
      'Site.NotFound.Path.Description': 'Nothing at {path}.',
      'Site.NotFound.Guess.Description': 'Did you mean:',
      'Site.NotFound.Fallback.Description': 'Try one of these:',
      'Site.Urls.Description':
        'A good site is a tree people can guess. Click a path to see what lives there.',
      'Site.Urls.Tree.Label': 'Recommended URL tree',
      'Site.Urls.Rules.Title': 'Rules for every app',
      'Site.Urls.Rule1':
        'Real paths, never #. Every page, tab, filter and open item has its own URL.',
      'Site.Urls.Rule2': 'Lowercase words separated by hyphens. Short, readable, stable.',
      'Site.Urls.Rule3': 'One canonical URL per page. Renamed pages keep a permanent redirect.',
      'Site.Urls.Rule4':
        'Unknown URLs return a real 404 status with a page that suggests the right place.',
      'Site.Urls.Rule5':
        'Language by ?lang=fr or en, with the browser language as the default. Same path in both.',
      'Site.Urls.Rule6':
        'The base path belongs to the app. Never touch another app or the shared zone.',
      'Site.Urls.Rule7':
        'Every public page has title "App name · Page", a description and a share image.',
      'Site.Urls.Node.Root.Why':
        'Landing page: what the app is, one primary action, a link into the app.',
      'Site.Urls.Node.Root.Rule1': 'Rich og: and twitter: tags with a 1200x630 image.',
      'Site.Urls.Node.Root.Rule2': 'Never redirects a first-time visitor away.',
      'Site.Urls.Node.App.Why':
        'The app itself. Every view, tab, filter and open item is in the URL, so a link restores it.',
      'Site.Urls.Node.App.Rule1':
        'State in the path or query: /app/projects/42?tab=history&q=roof.',
      'Site.Urls.Node.App.Rule2': 'Popups and inspectors are URL state too (?open=42).',
      'Site.Urls.Node.AppSection.Why': 'One page per top-level area (calendar, table, map).',
      'Site.Urls.Node.AppItem.Why': 'One item. Shareable, and the link previews with its own card.',
      'Site.Urls.Node.Blog.Why':
        'News, release notes and how-tos. Every app should have one: it explains the product, feeds search engines and gives people a reason to come back.',
      'Site.Urls.Node.Blog.Rule1': 'Newest first, one post per URL, a short summary on the list.',
      'Site.Urls.Node.Blog.Rule2': 'Each post has its own og:image and description.',
      'Site.Urls.Node.BlogSlug.Why': 'A post. Lowercase words with hyphens, no dates in the slug.',
      'Site.Urls.Node.BlogTag.Why': 'Posts for one topic.',
      'Site.Urls.Node.BlogRss.Why': 'Feed for readers and for the in-app "what is new" banner.',
      'Site.Urls.Node.Wiki.Why': 'The user guide: how to use the app, written for people.',
      'Site.Urls.Node.WikiTopic.Why':
        'One task or concept per page, linked from the app with a help icon.',
      'Site.Urls.Node.Docs.Why': 'The developer docs: how it works under the hood.',
      'Site.Urls.Node.DocsArchitecture.Why': 'Layers, data flow, storage, sync.',
      'Site.Urls.Node.DocsApi.Why': 'Human guide to the API, next to the generated reference.',
      'Site.Urls.Node.DocsContributing.Why': 'How to run, test and ship it.',
      'Site.Urls.Node.Search.Why':
        'Global search results page. Ctrl+K opens the same search as a popup.',
      'Site.Urls.Node.Search.Rule1': '/search?q=term is a real, shareable URL.',
      'Site.Urls.Node.Roadmap.Why': 'What is next and in progress, with votes.',
      'Site.Urls.Node.Roadmap.Rule1':
        'Votes are tied to a signed-in user or a server-issued id, never a client header.',
      'Site.Urls.Node.Changelog.Why': 'Every change in plain words, newest first.',
      'Site.Urls.Node.Status.Why':
        'Is it up? Own services and third-party ones, with a verdict sentence.',
      'Site.Urls.Node.Tests.Why':
        'Visible test results: passing and failing, with the build they ran on.',
      'Site.Urls.Node.Settings.Why':
        'Preferences and account. Opens as a popup over the app when possible; the URL still works on its own.',
      'Site.Urls.Node.SettingsAppearance.Why':
        'Skin, light or dark, yellow filter, UI scale, units.',
      'Site.Urls.Node.SettingsLanguage.Why': 'French or English.',
      'Site.Urls.Node.SettingsAudio.Why':
        'Music and sound effects: on or off, with a volume slider for each.',
      'Site.Urls.Node.SettingsShortcuts.Why': 'Rebindable keyboard shortcuts.',
      'Site.Urls.Node.SettingsSecurity.Why': 'Account, sessions and devices, sign out everywhere.',
      'Site.Urls.Node.SettingsData.Why': 'Export all my data, delete all my data, save targets.',
      'Site.Urls.Node.SettingsAbout.Why':
        'Build version and time, update check, credits, licences.',
      'Site.Urls.Node.About.Why': 'Who made it and why.',
      'Site.Urls.Node.AboutCredits.Why': 'People, tools and assets.',
      'Site.Urls.Node.AboutBrand.Why': 'Logo, colours and downloadable PNG and SVG files.',
      'Site.Urls.Node.AboutLicenses.Why': 'The licence this app uses and third-party notices.',
      'Site.Urls.Node.Privacy.Why': 'What is stored and why.',
      'Site.Urls.Node.Terms.Why': 'Terms of use.',
      'Site.Urls.Node.Api.Why': 'The Worker API, on the same origin so there is no CORS to manage.',
      'Site.Urls.Node.ApiHealth.Why': 'Cheap check for monitors.',
      'Site.Urls.Node.ApiDocs.Why':
        'Interactive reference (Scalar) generated from the OpenAPI spec.',
      'Site.Urls.Node.ApiOpenapi.Why': 'The spec itself.',
      'Site.Urls.Node.OgImage.Why': 'Generated share cards for link previews.',
      'Site.Urls.Node.Sitemap.Why': 'Every public URL, for search engines.',
      'Site.Urls.Node.Robots.Why': 'What crawlers may read.',
    },
  ),
);

export const { useT: usePagesT } = createI18n(pagesMessages);
