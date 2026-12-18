/**
 * catalog.project.ts: French and English copy for the project pages of Blue Design.
 *
 * Where it lives: apps/site/src. Read by Particles, Audio, Microphone, Automations, Roadmap,
 * Comparisons, Tests and the licences list.
 * Problem: these pages show Blue Design features (particles, sound, rules, a roadmap). Titles and leads name
 * the component and what it teaches; only the sample data (a made-up blueberry farm) keeps the farm wording.
 * What it does: one flat catalog, French first. Keys are Site.Farm.<Page>.<Item>.
 * Gotcha: the names of the particle presets live in farm/particleLabels.ts (data keyed by preset id).
 */
import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';

export const projectMessages = registerCatalog(
  'site.project',
  defineMessages(
    {
      'Site.Farm.Particles.Title': 'Particules : effets et ambiance',
      'Site.Farm.Particles.Lead':
        'Pollen, floraison, gel, pluie, abeilles et confettis. Chaque effet accompagne un événement (alerte, saison, tâche terminée), s’éteint en mode économie et respecte le mouvement réduit. Touchez la scène pour le déclencher. Les données sont fictives (une bleuetière).',
      'Site.Farm.Audio.Lead':
        'Chaque son de Blue Design est un événement : une tâche terminée, une alerte, un lot approuvé. L’application dit ce qui s’est passé, et la bibliothèque audio décide de son son, généré à la volée ou tiré d’un échantillon, par un seul mélangeur.',
      'Site.Farm.Audio.Soundboard.Title': 'Table de sons',
      'Site.Farm.Audio.Microphone.Text':
        'Les notes vocales passent par le microphone : branchez-le, voyez son niveau et entendez-vous avec de la réverbération.',
      'Site.Farm.Audio.Notes.Text':
        'Le son démarre après un premier clic, comme l’exige tout navigateur. Sur un téléphone en mode économie, les sons générés ne coûtent presque rien : aucun fichier à télécharger sur un mauvais réseau.',
      'Site.Farm.Microphone.Lead':
        'Le microphone est la source des notes vocales. Vérifiez le niveau et la boucle de retour avant de dicter, par exemple « mildiou possible, champ 2 » (donnée fictive).',
      'Site.Farm.Automations.Sensors.Title': 'Déclencheurs simulés : capteurs',
      'Site.Farm.Automations.Sensors.Text':
        'Un capteur n’écrit une valeur que lorsqu’il franchit un seuil. Appuyez pour en simuler un et regardez la règle correspondante se déclencher dans le journal.',
      'Site.Farm.Automations.Moisture.Action': 'Humidité du sol à 17 %',
      'Site.Farm.Automations.Frost.Action': 'Température à 1,5 °C',
      'Site.Farm.Automations.Ripe.Action': 'Baies à 13 °Brix',
      'Site.Farm.Automations.Reading.Label': 'Dernière lecture : {value}',
      'Site.Farm.Automations.Reading.None': 'Aucune lecture pour l’instant',
      'Site.Farm.Automations.Moisture.Name': 'Irriguer quand l’humidité est basse',
      'Site.Farm.Automations.Moisture.Title': 'Irrigation lancée à la Pointe Nord',
      'Site.Farm.Automations.Moisture.Body':
        'Humidité du sol sous 20 %. Les arroseurs tournent pendant 20 minutes.',
      'Site.Farm.Automations.Frost.Name': 'Alerte de gel à 2 °C',
      'Site.Farm.Automations.Frost.Title': 'Gel prévu cette nuit à la Pointe Nord',
      'Site.Farm.Automations.Frost.Body':
        'Température sous 2 °C. Allumez les pots à feu et démarrez les arroseurs avant 3 h.',
      'Site.Farm.Automations.Ripe.Name': 'Avis : prêt à cueillir',
      'Site.Farm.Automations.Ripe.Title': 'Le Rang des Outardes est prêt à cueillir',
      'Site.Farm.Automations.Ripe.Body':
        '13 °Brix et une bonne fermeté. Biscuit a goûté, il approuve.',
      'Site.Farm.Automations.Summary.Name': 'Sommaire aux acheteurs (chaque matin)',
      'Site.Farm.Automations.Summary.Title': 'Sommaire des acheteurs prêt',
      'Site.Farm.Automations.Summary.Body':
        'Un courriel attend pour la coop et les marchés : stocks, prix et prochaine cueillette.',
      'Site.Farm.Roadmap.Lead':
        'La feuille de route de Blue Design en colonnes d’état : ce qui est livré, ce qui est en cours et ce qui vient ensuite.',
      'Site.Farm.Roadmap.Doing.Title': 'En cours',
      'Site.Farm.Roadmap.Next.Title': 'À venir',
      'Site.Farm.Roadmap.Later.Title': 'Plus tard',
      'Site.Farm.Roadmap.Done.Title': 'Livré',
      'Site.Farm.Roadmap.Progress.Title': 'Avancement',
      'Site.Farm.Comparisons.Lead':
        'Comment Blue Design se compare aux autres systèmes, jugé sur ce qu’il faut pour bâtir une application complète : thèmes clair et sombre, mobile, hors ligne, deux langues. Les cotes viennent de la documentation publique de chaque projet.',
      'Site.Farm.Tests.Lead':
        'Chaque build passe ses tests avant de partir. Si un test échoue, la publication s’arrête et un billet s’ouvre.',
      'Site.Farm.Licenses.Lead': 'Chaque paquet libre livré avec Blue Design, avec sa licence.',
    },
    {
      'Site.Farm.Particles.Title': 'Particles: effects and atmosphere',
      'Site.Farm.Particles.Lead':
        'Pollen, blossom, frost, rain, bees and confetti. Every effect goes with an event (alert, season, finished task), turns off in economy mode and respects reduced motion. Tap the stage to fire one. The data is fictional (a blueberry farm).',
      'Site.Farm.Audio.Lead':
        'Every sound in Blue Design is an event: a finished task, an alert, an approved batch. The app says what happened, and the audio library decides how it sounds, generated on the fly or taken from a sample, through one mixer.',
      'Site.Farm.Audio.Soundboard.Title': 'Sound table',
      'Site.Farm.Audio.Microphone.Text':
        'Voice notes go through the microphone: plug it in, watch its level and hear yourself with reverb.',
      'Site.Farm.Audio.Notes.Text':
        'Sound starts after a first click, as every browser requires. On a phone in economy mode, generated sounds cost almost nothing: no files to download on a poor network.',
      'Site.Farm.Microphone.Lead':
        'The microphone is the source of voice notes. Check the level and the loopback before you dictate, for example “possible mildew, field 2” (sample data).',
      'Site.Farm.Automations.Sensors.Title': 'Simulated triggers: sensors',
      'Site.Farm.Automations.Sensors.Text':
        'A sensor only writes a value when it crosses a threshold. Press one to simulate it and watch the matching rule fire in the log.',
      'Site.Farm.Automations.Moisture.Action': 'Soil moisture at 17%',
      'Site.Farm.Automations.Frost.Action': 'Temperature at 1.5 °C',
      'Site.Farm.Automations.Ripe.Action': 'Berries at 13 °Brix',
      'Site.Farm.Automations.Reading.Label': 'Last reading: {value}',
      'Site.Farm.Automations.Reading.None': 'No reading yet',
      'Site.Farm.Automations.Moisture.Name': 'Irrigate when moisture is low',
      'Site.Farm.Automations.Moisture.Title': 'Irrigation started at Pointe Nord',
      'Site.Farm.Automations.Moisture.Body':
        'Soil moisture below 20%. The sprinklers run for 20 minutes.',
      'Site.Farm.Automations.Frost.Name': 'Frost alert at 2 °C',
      'Site.Farm.Automations.Frost.Title': 'Frost expected tonight at Pointe Nord',
      'Site.Farm.Automations.Frost.Body':
        'Temperature below 2 °C. Light the smudge pots and start the sprinklers before 3 am.',
      'Site.Farm.Automations.Ripe.Name': 'Notice: pick-ready',
      'Site.Farm.Automations.Ripe.Title': 'Rang des Outardes is ready to pick',
      'Site.Farm.Automations.Ripe.Body':
        '13 °Brix and good firmness. Biscuit tasted it and approves.',
      'Site.Farm.Automations.Summary.Name': 'Buyer summary (every morning)',
      'Site.Farm.Automations.Summary.Title': 'Buyer summary is ready',
      'Site.Farm.Automations.Summary.Body':
        'An email is waiting for the co-op and the markets: stock, prices and the next pick.',
      'Site.Farm.Roadmap.Lead':
        'The Blue Design roadmap as status columns: what is shipped, what is in progress and what comes next.',
      'Site.Farm.Roadmap.Doing.Title': 'In progress',
      'Site.Farm.Roadmap.Next.Title': 'Coming up',
      'Site.Farm.Roadmap.Later.Title': 'Later',
      'Site.Farm.Roadmap.Done.Title': 'Shipped',
      'Site.Farm.Roadmap.Progress.Title': 'Progress',
      'Site.Farm.Comparisons.Lead':
        'How Blue Design compares with other systems, judged on what it takes to build a complete app: light and dark themes, mobile, offline, two languages. Ratings come from each project’s public docs.',
      'Site.Farm.Tests.Lead':
        'Every build passes its tests before it ships. If a test fails, the release stops and a ticket opens.',
      'Site.Farm.Licenses.Lead':
        'Every open source package shipped with Blue Design, with its licence.',
    },
  ),
);

export type ProjectKey = keyof typeof projectMessages.fr;

export const { useT: useProjectT } = createI18n(projectMessages);
