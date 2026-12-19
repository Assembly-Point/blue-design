/**
 * messages.ts: the French and English words of the stop timeline.
 *
 * Context: StopTimeline.tsx reads every label through useTimelineT(). The names of the stops themselves
 * (Closed, Open, Flat) come from the app that owns the values, because they differ per app.
 * Gotcha: the keys must be the same in both languages, the parity test checks it.
 */
import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';

export const timelineMessages = registerCatalog(
  'three.timeline',
  defineMessages(
    {
      'Three.Timeline.Group.Label': 'Chronologie',
      'Three.Timeline.Reverse.Label': 'Lire en arrière jusqu’à l’arrêt précédent',
      'Three.Timeline.Play.Label': 'Lire jusqu’à l’arrêt suivant',
      'Three.Timeline.Pause.Label': 'Pause',
      'Three.Timeline.Speed.Label': 'Vitesse',
      'Three.Timeline.Stops.Label': 'Arrêts',
    },
    {
      'Three.Timeline.Group.Label': 'Timeline',
      'Three.Timeline.Reverse.Label': 'Play backwards to the previous stop',
      'Three.Timeline.Play.Label': 'Play to the next stop',
      'Three.Timeline.Pause.Label': 'Pause',
      'Three.Timeline.Speed.Label': 'Speed',
      'Three.Timeline.Stops.Label': 'Stops',
    },
  ),
);

export const { useT: useTimelineT } = createI18n(timelineMessages);
