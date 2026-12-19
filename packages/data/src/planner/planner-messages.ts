/**
 * planner-messages.ts: French and English strings of DayPlanner and PriorityTriangle.
 *
 * Context: kept beside the planner so the shared data catalog stays untouched. Registered for the parity test.
 * What it does: only accessible names and live readouts live here; the app passes its own titles.
 * Gotcha: French uses a non-breaking space before a colon.
 */
import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';

export const plannerMessages = registerCatalog(
  'data.planner',
  defineMessages(
    {
      'Planner.Label': 'Planificateur de la journée',
      'Planner.Day.Label': 'Journée',
      'Planner.ZoomIn.Action': 'Agrandir l’échelle',
      'Planner.ZoomOut.Action': 'Réduire l’échelle',
      'Planner.Now.Label': 'Maintenant, {time}',
      'Planner.Block.Fixed.Label': '{title}, de {start} à {end}',
      'Planner.Block.Flow.Label': '{title}, prévu de {start} à {end}',
      'Planner.Block.Late.Label': '{title}, en retard, prévu de {start} à {end}',
      'Planner.Block.Done.Label': '{title}, terminé',
      'Planner.Resize.Label': 'Changer la durée de {title}',
      'Planner.Late.Label': 'En retard',
      'Planner.Triangle.Label': 'Impact, urgence et facilité',
      'Planner.Triangle.Result': 'Priorité\u00a0: {level}, {score}',
      'Planner.Axis.Value': '{label}\u00a0: {value}',
    },
    {
      'Planner.Label': 'Day planner',
      'Planner.Day.Label': 'Day',
      'Planner.ZoomIn.Action': 'Zoom in',
      'Planner.ZoomOut.Action': 'Zoom out',
      'Planner.Now.Label': 'Now, {time}',
      'Planner.Block.Fixed.Label': '{title}, {start} to {end}',
      'Planner.Block.Flow.Label': '{title}, planned {start} to {end}',
      'Planner.Block.Late.Label': '{title}, late, planned {start} to {end}',
      'Planner.Block.Done.Label': '{title}, done',
      'Planner.Resize.Label': 'Change the length of {title}',
      'Planner.Late.Label': 'Late',
      'Planner.Triangle.Label': 'Impact, urgency and ease',
      'Planner.Triangle.Result': 'Priority: {level}, {score}',
      'Planner.Axis.Value': '{label}: {value}',
    },
  ),
);

export const { useT: usePlannerT } = createI18n(plannerMessages);
