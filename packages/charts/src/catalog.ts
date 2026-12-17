/**
 * catalog.ts: the French and English strings of the charts package (graph, node editor, quality and perf panels)
 *
 * Context: declared with defineMessages from @apds/i18n and registered for the parity test. Labels an
 * app passes in (series names, node titles) stay the app's own; only the package's controls are here.
 * Use useChartsT() in components and chartsMsg() in plain functions.
 */
import {
  createI18n,
  currentLocale,
  defineMessages,
  registerCatalog,
  translate,
  type Values,
} from '@apds/i18n/core';

export const chartsMessages = registerCatalog(
  'charts',
  defineMessages(
    {
      'Charts.Graph.View.Label': 'Vue',
      'Charts.Reset.Action': 'Réinitialiser',
      'Charts.Quality.Label': 'Qualité graphique',
      'Charts.Quality.Level.Label': 'Qualité',
      'Charts.Quality.Resolution.Label': 'Résolution',
      'Charts.Quality.FrameCap.Label': 'Limite d’images',
      'Charts.NodeEditor.Label': 'Graphe de nœuds',
      'Charts.Minimap.Label': 'Carte d’ensemble. Cliquez pour déplacer la vue.',
      'Charts.NodeToolbar.Label': 'Outils du graphe',
      'Charts.Undo.Action': 'Annuler',
      'Charts.Redo.Action': 'Rétablir',
      'Charts.ZoomIn.Action': 'Zoom avant',
      'Charts.ZoomOut.Action': 'Zoom arrière',
      'Charts.FitView.Action': 'Ajuster à la vue',
      'Charts.Perf.Timeline.Label':
        'Frise des images, la plus récente à droite. Les flèches sélectionnent une image.',
      'Charts.Perf.FPS.Label': 'IPS',
      'Charts.Perf.FrameAvg.Label': 'Image moyenne',
      'Charts.Perf.FrameP95.Label': 'Image p95',
      'Charts.Perf.Worst.Label': 'Pire',
      'Charts.Perf.Label': 'Performance',
      'Charts.Perf.Budget.Label': 'Images au-delà du budget',
      'Charts.Perf.WorstFrame.Label': 'Pire image',
      'Charts.Perf.ResetZoom.Action': 'Réinitialiser le zoom',
      'Charts.Perf.ShowSlowest.Action': 'Afficher les plus lentes',
      'Charts.Demo.Orders.Title': 'Commandes par jour de la semaine',
      'Charts.Demo.Traffic.Title': 'Sources de trafic',
      'Charts.Demo.Activity.Title': 'Activité par jour et par heure',
      'Charts.Demo.Events.Unit': ' événements',
      'Charts.Demo.Regions.Title': 'Régions témoins selon la valeur',
      'Charts.Demo.Cpu.Label': 'Processeur',
      'Charts.Demo.Memory.Label': 'Mémoire',
      'Charts.Demo.Disk.Label': 'Disque',
      'Charts.Demo.ActiveUsers.Label': 'Utilisateurs actifs',
      'Charts.Demo.ErrorRate.Label': 'Taux d’erreur',
      'Charts.Demo.Trend.Label': 'Tendance à la hausse',
      'Charts.Demo.AppRelations.Title': 'Relations entre les applications',
    },
    {
      'Charts.Graph.View.Label': 'View',
      'Charts.Reset.Action': 'Reset',
      'Charts.Quality.Label': 'Graphics quality',
      'Charts.Quality.Level.Label': 'Quality',
      'Charts.Quality.Resolution.Label': 'Resolution',
      'Charts.Quality.FrameCap.Label': 'Frame cap',
      'Charts.NodeEditor.Label': 'Node graph',
      'Charts.Minimap.Label': 'Minimap. Click to move the view.',
      'Charts.NodeToolbar.Label': 'Graph tools',
      'Charts.Undo.Action': 'Undo',
      'Charts.Redo.Action': 'Redo',
      'Charts.ZoomIn.Action': 'Zoom in',
      'Charts.ZoomOut.Action': 'Zoom out',
      'Charts.FitView.Action': 'Fit to view',
      'Charts.Perf.Timeline.Label':
        'Frame timeline, newest on the right. Arrow keys select a frame.',
      'Charts.Perf.FPS.Label': 'FPS',
      'Charts.Perf.FrameAvg.Label': 'Frame avg',
      'Charts.Perf.FrameP95.Label': 'Frame p95',
      'Charts.Perf.Worst.Label': 'Worst',
      'Charts.Perf.Label': 'Performance',
      'Charts.Perf.Budget.Label': 'Frames over budget',
      'Charts.Perf.WorstFrame.Label': 'Worst frame',
      'Charts.Perf.ResetZoom.Action': 'Reset zoom',
      'Charts.Perf.ShowSlowest.Action': 'Show slowest',
      'Charts.Demo.Orders.Title': 'Orders per weekday',
      'Charts.Demo.Traffic.Title': 'Traffic sources',
      'Charts.Demo.Activity.Title': 'Activity by day and hour',
      'Charts.Demo.Events.Unit': ' events',
      'Charts.Demo.Regions.Title': 'Sample regions by value',
      'Charts.Demo.Cpu.Label': 'CPU',
      'Charts.Demo.Memory.Label': 'Memory',
      'Charts.Demo.Disk.Label': 'Disk',
      'Charts.Demo.ActiveUsers.Label': 'Active users',
      'Charts.Demo.ErrorRate.Label': 'Error rate',
      'Charts.Demo.Trend.Label': 'Trend, rising',
      'Charts.Demo.AppRelations.Title': 'App relations',
    },
  ),
);

export type ChartsMsgKey = keyof typeof chartsMessages.fr;

export const { useT: useChartsT } = createI18n(chartsMessages);

/** For plain functions that are not components (no hook available). */
export const chartsMsg = (key: ChartsMsgKey, values?: Values): string =>
  translate(chartsMessages, currentLocale(), key, values);
