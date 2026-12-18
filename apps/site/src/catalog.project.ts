/**
 * catalog.project.ts: French and English copy for the project pages of the Bleuet tool.
 *
 * Where it lives: apps/site/src. Read by Particles, Audio, Microphone, Automations, Roadmap,
 * Comparisons, Tests and the licences list.
 * Problem: these pages describe Blue Design features (particles, sound, rules, a roadmap) that must read
 * as real parts of a blueberry farm tool, not as a generic design-system wiki.
 * What it does: one flat catalog, French first. Keys are Site.Farm.<Page>.<Item>.
 * Gotcha: the names of the particle presets live in farm/particleLabels.ts (data keyed by preset id).
 */
import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';

export const projectMessages = registerCatalog(
  'site.project',
  defineMessages(
    {
      'Site.Farm.Particles.Title': 'Particules : la météo de la ferme',
      'Site.Farm.Particles.Lead':
        'Pollen, floraison, gel, pluie, abeilles et confettis de bleuets. Chaque effet a un vrai rôle dans Bleuet : il accompagne une alerte, une saison ou une récolte terminée. Touchez la scène pour le déclencher.',
      'Site.Farm.Audio.Lead':
        'Chaque son de Bleuet est un événement : une cueillette, une alerte de gel, un lot approuvé. L’application dit ce qui s’est passé, et la bibliothèque audio décide de son son, généré à la volée ou tiré d’un échantillon, par un seul mélangeur.',
      'Site.Farm.Audio.Soundboard.Title': 'Les sons de la ferme',
      'Site.Farm.Audio.Microphone.Text':
        'Les notes vocales du carnet de champ passent par le microphone : branchez-le, voyez son niveau et entendez-vous avec de la réverbération, comme dans la grange.',
      'Site.Farm.Audio.Notes.Text':
        'Le son démarre après un premier clic, comme l’exige tout navigateur. Au champ, sur un téléphone en mode économie, les sons générés ne coûtent presque rien : aucun fichier à télécharger sur un mauvais réseau.',
      'Site.Farm.Microphone.Lead':
        'Le microphone est la source des notes vocales du carnet de champ. Vérifiez le niveau et la boucle de retour avant de dicter vos observations dans les rangs : « mildiou possible, champ 2 ».',
      'Site.Farm.Automations.Sensors.Title': 'Capteurs du champ (simulés)',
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
        'La feuille de route de Bleuet et de Blue Design, lue comme un calendrier de verger : ce qui est récolté, ce qui pousse et ce qu’on plantera ensuite.',
      'Site.Farm.Roadmap.Doing.Title': 'En croissance',
      'Site.Farm.Roadmap.Next.Title': 'À planter',
      'Site.Farm.Roadmap.Later.Title': 'Prochaine saison',
      'Site.Farm.Roadmap.Done.Title': 'Récolté',
      'Site.Farm.Roadmap.Progress.Title': 'Avancement de la saison',
      'Site.Farm.Comparisons.Lead':
        'Comment Blue Design se compare aux autres systèmes, jugé sur ce qu’il faut pour bâtir Bleuet : thèmes clair et sombre, mobile dans le champ, hors ligne sans réseau, deux langues. Les cotes viennent de la documentation publique de chaque projet.',
      'Site.Farm.Tests.Lead':
        'Chaque build est goûté avant de partir, comme chaque lot. Si un test échoue, Biscuit recrache la baie et on ouvre un billet.',
      'Site.Farm.Licenses.Lead':
        'Les racines de Bleuet : chaque paquet libre livré avec l’outil, avec sa licence.',
    },
    {
      'Site.Farm.Particles.Title': 'Particles: the weather on the farm',
      'Site.Farm.Particles.Lead':
        'Pollen, blossom, frost, rain, bees and blueberry confetti. Every effect has a real job in Bleuet: it goes with an alert, a season or a finished harvest. Tap the stage to fire one.',
      'Site.Farm.Audio.Lead':
        'Every sound in Bleuet is an event: a pick, a frost alert, an approved batch. The app says what happened, and the audio library decides how it sounds, generated on the fly or taken from a sample, through one mixer.',
      'Site.Farm.Audio.Soundboard.Title': 'Sounds of the farm',
      'Site.Farm.Audio.Microphone.Text':
        'Voice notes for the field journal go through the microphone: plug it in, watch its level and hear yourself with reverb, as if you were in the barn.',
      'Site.Farm.Audio.Notes.Text':
        'Sound starts after a first click, as every browser requires. In the field, on a phone in economy mode, generated sounds cost almost nothing: no files to download on a poor network.',
      'Site.Farm.Microphone.Lead':
        'The microphone is the source of the field journal’s voice notes. Check the level and the loopback before you dictate what you see in the rows: “possible mildew, field 2”.',
      'Site.Farm.Automations.Sensors.Title': 'Field sensors (simulated)',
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
        'The roadmap of Bleuet and Blue Design, read like an orchard calendar: what is harvested, what is growing and what we plant next.',
      'Site.Farm.Roadmap.Doing.Title': 'Growing',
      'Site.Farm.Roadmap.Next.Title': 'To plant',
      'Site.Farm.Roadmap.Later.Title': 'Next season',
      'Site.Farm.Roadmap.Done.Title': 'Harvested',
      'Site.Farm.Roadmap.Progress.Title': 'Season progress',
      'Site.Farm.Comparisons.Lead':
        'How Blue Design compares with other systems, judged on what it takes to build Bleuet: light and dark themes, mobile in the field, offline with no signal, two languages. Ratings come from each project’s public docs.',
      'Site.Farm.Tests.Lead':
        'Every build is tasted before it ships, like every batch. If a test fails, Biscuit spits the berry out and we open a ticket.',
      'Site.Farm.Licenses.Lead':
        'The roots of Bleuet: every open source package shipped with the tool, with its licence.',
    },
  ),
);

export type ProjectKey = keyof typeof projectMessages.fr;

export const { useT: useProjectT } = createI18n(projectMessages);
