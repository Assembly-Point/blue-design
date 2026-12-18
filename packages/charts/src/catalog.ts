/**
 * catalog.ts: French and English text for every chart, graph, perf panel and graphics control.
 * Keys start with Charts and follow the APDS key standard (README, "The standard"): the path runs
 * from the screen to the text, and the last segment says what the text is (Label, Action, ...).
 * Components read text with useT(); plain functions return a reason key that a component translates.
 * Sample data (series names, fake users, sample nodes) is not in here on purpose.
 */
import { createI18n, defineMessages, registerCatalog } from '@apds/i18n/core';

export const chartsMessages = registerCatalog(
  'charts',
  defineMessages(
    {
      'Charts.Graphics.Panel.Label': 'Qualité graphique',
      'Charts.Graphics.Quality.Label': 'Qualité',
      'Charts.Graphics.Auto.Label': 'Auto',
      'Charts.Graphics.Preset.Auto.Label': 'Auto ({tier})',
      'Charts.Graphics.Preset.Low.Label': 'Basse',
      'Charts.Graphics.Preset.Medium.Label': 'Moyenne',
      'Charts.Graphics.Preset.High.Label': 'Élevée',
      'Charts.Graphics.Status.Line':
        '{reason}, {edges}, {shadows}{count, plural, =0 {} one {, # réglage personnalisé} other {, # réglages personnalisés}}',
      'Charts.Graphics.Edges.Smooth': 'bords lissés',
      'Charts.Graphics.Edges.Raw': 'sans lissage',
      'Charts.Graphics.Shadows.On': 'ombres activées',
      'Charts.Graphics.Shadows.Off': 'ombres désactivées',
      'Charts.Graphics.Resolution.Label': 'Résolution',
      'Charts.Graphics.FrameCap.Label': 'Plafond d’images',
      'Charts.Graphics.FrameCap.None': 'Aucun',
      'Charts.Graphics.Edges.Label': 'Bords lissés',
      'Charts.Graphics.Shadows.Label': 'Ombres',
      'Charts.Graphics.Effects.Label': 'Effets',
      'Charts.Graphics.On.Label': 'Activé',
      'Charts.Graphics.Off.Label': 'Désactivé',
      'Charts.Graphics.Reset.Action': 'Réinitialiser',
      'Charts.Graphics.Reason.Weak': 'logiciel ou GPU faible',
      'Charts.Graphics.Reason.Limited': 'mémoire ou cœurs limités',
      'Charts.Graphics.Reason.Discrete': 'GPU dédié',
      'Charts.Graphics.Reason.Dense': 'écran dense, GPU inconnu',
      'Charts.Graphics.Reason.Default': 'réglage par défaut de cet appareil',
      'Charts.Graphics.Reason.Manual': 'choisi par vous',

      'Charts.Perf.Panel.Label': 'Performance',
      'Charts.Perf.Timeline.Label':
        'Chronologie des images, la plus récente à droite. Les flèches sélectionnent une image.',
      'Charts.Perf.Frame.Label': 'Image {index}, {ms} ms',
      'Charts.Perf.Frame.Position': 'Image {index} sur {count} : {ms} ms',
      'Charts.Perf.Flame.Label': 'Flammes d’une image de {ms} ms',
      'Charts.Perf.Span.Label': '{name}, {ms} ms. Appuyez sur Entrée pour zoomer.',
      'Charts.Perf.Span.Tooltip': '{name} : {ms} ms',
      'Charts.Perf.ResetZoom.Action': 'Réinitialiser le zoom',
      'Charts.Perf.ShowSlowest.Action': 'Afficher la plus lente',
      'Charts.Perf.Fps.Label': 'FPS',
      'Charts.Perf.FrameAvg.Label': 'Image moyenne',
      'Charts.Perf.FrameP95.Label': 'Image p95',
      'Charts.Perf.Worst.Label': 'Pire',
      'Charts.Perf.WorstFrame.Label': 'Pire image',
      'Charts.Perf.OverBudget.Label': 'Images hors budget',
      'Charts.Perf.Quality.Lowered':
        'Qualité abaissée de {from} à {to} ({fps} fps pendant {seconds} s).',
      'Charts.Perf.Undo.Action': 'Annuler',
      'Charts.Perf.SelfTime.Caption': 'Temps propre par étendue dans l’image sélectionnée',
      'Charts.Perf.SelfTime.Span.Label': 'Étendue',
      'Charts.Perf.SelfTime.Ms.Label': 'Temps propre (ms)',

      'Charts.NodeEditor.Graph.Label': 'Graphe de nœuds',
      'Charts.NodeEditor.Summary.Label':
        '{nodes, plural, =0 {Aucun nœud} one {# nœud} other {# nœuds}}, {wires, plural, =0 {aucun fil} one {# fil} other {# fils}}',
      'Charts.NodeEditor.Node.Label':
        '{label}, {kind, select, source {source} process {traitement} output {sortie} other {{kind}}}. {inputs, plural, =0 {Aucune entrée} one {# entrée} other {# entrées}}, {outputs, plural, =0 {aucune sortie} one {# sortie} other {# sorties}}.',
      'Charts.NodeEditor.Pin.Input.Label': 'Entrée {pin} de {node}',
      'Charts.NodeEditor.Pin.Output.Label': 'Sortie {pin} de {node}. Entrée pour commencer un fil.',
      'Charts.NodeEditor.Status.Pending':
        'Choisissez une entrée pour terminer le fil (Échap annule)',
      'Charts.NodeEditor.Status.Connected': 'Connecté',
      'Charts.NodeEditor.Error.Unknown': 'Nœud inconnu',
      'Charts.NodeEditor.Error.Direction': 'Les fils vont d’une sortie vers une entrée',
      'Charts.NodeEditor.Error.Duplicate': 'Déjà connecté',
      'Charts.NodeEditor.Error.Type': 'Les types de broches ne correspondent pas',
      'Charts.NodeEditor.Error.Loop': 'Cela créerait une boucle',
      'Charts.NodeEditor.Minimap.Label': 'Carte miniature. Cliquez pour déplacer la vue.',
      'Charts.NodeEditor.Toolbar.Label': 'Outils du graphe',
      'Charts.NodeEditor.Toolbar.Undo.Label': 'Annuler',
      'Charts.NodeEditor.Toolbar.Redo.Label': 'Rétablir',
      'Charts.NodeEditor.Toolbar.ZoomIn.Label': 'Zoom avant',
      'Charts.NodeEditor.Toolbar.ZoomOut.Label': 'Zoom arrière',
      'Charts.NodeEditor.Toolbar.Fit.Label': 'Ajuster à la vue',
      'Charts.NodeEditor.Shortcuts.Hint':
        'Maj-clic ou Maj-glisser : sélectionner · Ctrl+A : tout · Ctrl+C, Ctrl+V, Ctrl+D : copier, coller, dupliquer · Suppr : effacer',
      'Charts.NodeEditor.Add.Label': 'Ajouter un nœud',
      'Charts.NodeEditor.Add.Search.Label': 'Rechercher un nœud',
      'Charts.NodeEditor.Add.Empty': 'Aucun nœud ne correspond',
      'Charts.NodeEditor.Close.Label': 'Fermer',
      'Charts.NodeEditor.Menu.Canvas.Label': 'Actions du graphe',
      'Charts.NodeEditor.Menu.Node.Label': 'Actions du nœud',
      'Charts.NodeEditor.Menu.Wire.Label': 'Actions du fil',
      'Charts.NodeEditor.Menu.Pin.Label': 'Actions de la broche',
      'Charts.NodeEditor.Action.Add.Label': 'Ajouter un nœud',
      'Charts.NodeEditor.Action.Duplicate.Label': 'Dupliquer',
      'Charts.NodeEditor.Action.Delete.Label': 'Supprimer',
      'Charts.NodeEditor.Action.InsertOnWire.Label': 'Insérer un nœud sur le fil',
      'Charts.NodeEditor.Action.DeleteWire.Label': 'Supprimer le fil',
      'Charts.NodeEditor.Action.Disconnect.Label': 'Détacher la broche',
      'Charts.NodeEditor.Status.Added': 'Nœud ajouté',

      'Charts.Zoom.Hint.Label':
        '{label}. Ctrl et molette pour zoomer, flèches pour déplacer, 0 pour réinitialiser.',

      'Charts.ForceGraph.View.Label': 'Affichage',
      'Charts.ForceGraph.Graph.Label': 'Graphe',
      'Charts.ForceGraph.List.Label': 'Liste',
      'Charts.ForceGraph.Table.Caption': '{title} : nœuds et leurs liens',
      'Charts.ForceGraph.Table.Node.Label': 'Nœud',
      'Charts.ForceGraph.Table.Links.Label': 'Liens',
      'Charts.ForceGraph.Table.LinkedTo.Label': 'Relié à',
      'Charts.ForceGraph.Node.Label':
        '{label}, {count, plural, =0 {aucun lien} one {# lien} other {# liens}}. Entrée pour surligner les voisins.',

      'Charts.Bar.Value.Label': 'Valeur',
      'Charts.Bar.Item.Label': '{label} : {value}',

      'Charts.Donut.Value.Label': 'Valeur',
      'Charts.Donut.Share.Label': 'Part',
      'Charts.Donut.Summary.Label': '{title} : {values}',
      'Charts.Donut.Slice.Label': '{label} : {value}',
      'Charts.Donut.Total.Label': 'Total',

      'Charts.Heatmap.Day.Label': 'Jour',
      'Charts.Heatmap.Day.Mon': 'lun',
      'Charts.Heatmap.Day.Tue': 'mar',
      'Charts.Heatmap.Day.Wed': 'mer',
      'Charts.Heatmap.Day.Thu': 'jeu',
      'Charts.Heatmap.Day.Fri': 'ven',
      'Charts.Heatmap.Day.Sat': 'sam',
      'Charts.Heatmap.Day.Sun': 'dim',
      'Charts.Heatmap.Peak.Label': '{title}, le plus achalandé : {day} {hour}',
      'Charts.Heatmap.Cell.Label': '{day} {hour} : {value}{unit}',
      'Charts.Heatmap.Tip.Title': '{day} {hour}',

      'Charts.Map.Region.Label': 'Région',
      'Charts.Map.Value.Label': 'Valeur',
      'Charts.Map.Area.Label': '{name} : {value}{unit}',

      'Charts.XY.Chart.Label': 'Graphique {title}',
      'Charts.XY.X.Label': 'X',
      'Charts.XY.Summary.Label': '{title} : {names}',

      'Charts.Stat.Good.Label': 'OK',
      'Charts.Stat.Warn.Label': 'Attention',
      'Charts.Stat.Bad.Label': 'Critique',
      'Charts.Stat.Delta.Better': 'meilleur que la période précédente',
      'Charts.Stat.Delta.Worse': 'moins bon que la période précédente',

      'Charts.Shell.Table.Label': 'Tableau des données : {title}',

      'Charts.Demo.XY.Title': 'Visites par heure',
      'Charts.Demo.Bars.Title': 'Commandes par jour de la semaine',
      'Charts.Demo.Donut.Title': 'Sources de trafic',
      'Charts.Demo.Heat.Title': 'Activité par jour et par heure',
      'Charts.Demo.Heat.Unit': ' événements',
      'Charts.Demo.Map.Title': 'Régions d’exemple par valeur',
      'Charts.Demo.Force.Title': 'Relations entre applications',
      'Charts.Demo.Stats.Users.Label': 'Utilisateurs actifs',
      'Charts.Demo.Stats.Errors.Label': 'Taux d’erreur',
      'Charts.Demo.Stats.Trend.Label': 'Tendance à la hausse',
      'Charts.Demo.Meters.Cpu.Label': 'CPU',
      'Charts.Demo.Meters.Memory.Label': 'Mémoire',
      'Charts.Demo.Meters.Disk.Label': 'Disque',
      'Charts.Demo.Perf.Quality.Label': 'Qualité : {level}',

      'Charts.Variants.XyLine.Name': 'Courbe',
      'Charts.Variants.XyLine.Note':
        'Info-bulle au réticule, bascules de légende, zoom Ctrl+molette, pincement et glissement, touches fléchées, tableau équivalent.',
      'Charts.Variants.BarsVertical.Name': 'Barres verticales',
      'Charts.Variants.BarsVertical.Note':
        'Extrémités arrondies de 4 px sur la ligne de base, barres focalisables avec info-bulle.',
      'Charts.Variants.DonutRing.Name': 'Anneau',
      'Charts.Variants.DonutRing.Note':
        'Anneau complet avec le total au centre ; survolez ou sélectionnez une tranche pour la lire.',
      'Charts.Variants.HeatmapCells.Name': 'Cellules 7x24',
      'Charts.Variants.HeatmapCells.Note':
        'Grille jour par heure, navigation aux flèches entre les cellules, tableau équivalent.',
      'Charts.Variants.Map2d.Name': 'Choroplèthe',
      'Charts.Variants.Map2d.Note':
        'Régions plates teintées selon la valeur, focus clavier par région, tableau équivalent.',
      'Charts.Variants.StatTiles.Name': 'Tuiles et mini-courbes',
      'Charts.Variants.StatTiles.Note':
        'Grand nombre, variation avec flèche et texte, mini-courbe avec point final.',
      'Charts.Variants.StatMeters.Name': 'Jauges',
      'Charts.Variants.StatMeters.Note':
        'Jauges à seuils ; l’état utilise une icône et un mot en plus de la couleur.',
      'Charts.Variants.PerfFull.Name': 'Complet',
      'Charts.Variants.PerfFull.Note':
        'Indicateurs, chronologie des images, flammes simplifiées, tableau du temps propre, conseiller de qualité automatique avec Annuler.',
      'Charts.Variants.QualitySimple.Name': 'Préréglage seulement',
      'Charts.Variants.QualitySimple.Note':
        'Seulement le préréglage et la ligne d’état de ce que l’automatique a choisi.',
      'Charts.Variants.NodesCalm.Name': 'Sobre',
      'Charts.Variants.NodesCalm.Note':
        'Nœuds et fils neutres ; panoramique, broches, minicarte, contrôle de boucle, zoom sémantique, annuler.',
      'Charts.Variants.ForceGraph.Name': 'Graphe',
      'Charts.Variants.ForceGraph.Note':
        'Disposition en forces avec épinglage au glisser et surlignage des voisins ; passez à la liste à tout moment.',
    },
    {
      'Charts.Graphics.Panel.Label': 'Graphics quality',
      'Charts.Graphics.Quality.Label': 'Quality',
      'Charts.Graphics.Auto.Label': 'Auto',
      'Charts.Graphics.Preset.Auto.Label': 'Auto ({tier})',
      'Charts.Graphics.Preset.Low.Label': 'Low',
      'Charts.Graphics.Preset.Medium.Label': 'Medium',
      'Charts.Graphics.Preset.High.Label': 'High',
      'Charts.Graphics.Status.Line':
        '{reason}, {edges}, {shadows}{count, plural, =0 {} one {, # custom setting} other {, # custom settings}}',
      'Charts.Graphics.Edges.Smooth': 'smooth edges',
      'Charts.Graphics.Edges.Raw': 'no smoothing',
      'Charts.Graphics.Shadows.On': 'shadows on',
      'Charts.Graphics.Shadows.Off': 'shadows off',
      'Charts.Graphics.Resolution.Label': 'Resolution',
      'Charts.Graphics.FrameCap.Label': 'Frame cap',
      'Charts.Graphics.FrameCap.None': 'None',
      'Charts.Graphics.Edges.Label': 'Smooth edges',
      'Charts.Graphics.Shadows.Label': 'Shadows',
      'Charts.Graphics.Effects.Label': 'Effects',
      'Charts.Graphics.On.Label': 'On',
      'Charts.Graphics.Off.Label': 'Off',
      'Charts.Graphics.Reset.Action': 'Reset',
      'Charts.Graphics.Reason.Weak': 'software or weak GPU',
      'Charts.Graphics.Reason.Limited': 'limited memory or cores',
      'Charts.Graphics.Reason.Discrete': 'discrete GPU',
      'Charts.Graphics.Reason.Dense': 'dense screen, unknown GPU',
      'Charts.Graphics.Reason.Default': 'default for this device',
      'Charts.Graphics.Reason.Manual': 'chosen by you',

      'Charts.Perf.Panel.Label': 'Performance',
      'Charts.Perf.Timeline.Label':
        'Frame timeline, newest on the right. Arrow keys select a frame.',
      'Charts.Perf.Frame.Label': 'Frame {index}, {ms} ms',
      'Charts.Perf.Frame.Position': 'Frame {index} of {count}: {ms} ms',
      'Charts.Perf.Flame.Label': 'Flamegraph of one {ms} ms frame',
      'Charts.Perf.Span.Label': '{name}, {ms} ms. Press Enter to zoom.',
      'Charts.Perf.Span.Tooltip': '{name}: {ms} ms',
      'Charts.Perf.ResetZoom.Action': 'Reset zoom',
      'Charts.Perf.ShowSlowest.Action': 'Show slowest',
      'Charts.Perf.Fps.Label': 'FPS',
      'Charts.Perf.FrameAvg.Label': 'Frame avg',
      'Charts.Perf.FrameP95.Label': 'Frame p95',
      'Charts.Perf.Worst.Label': 'Worst',
      'Charts.Perf.WorstFrame.Label': 'Worst frame',
      'Charts.Perf.OverBudget.Label': 'Frames over budget',
      'Charts.Perf.Quality.Lowered': 'Quality lowered {from} to {to} ({fps} fps for {seconds} s).',
      'Charts.Perf.Undo.Action': 'Undo',
      'Charts.Perf.SelfTime.Caption': 'Self time per span in the selected frame',
      'Charts.Perf.SelfTime.Span.Label': 'Span',
      'Charts.Perf.SelfTime.Ms.Label': 'Self ms',

      'Charts.NodeEditor.Graph.Label': 'Node graph',
      'Charts.NodeEditor.Summary.Label':
        '{nodes, plural, =0 {No nodes} one {# node} other {# nodes}}, {wires, plural, =0 {no wires} one {# wire} other {# wires}}',
      'Charts.NodeEditor.Node.Label':
        '{label}, {kind, select, source {source} process {process} output {output} other {{kind}}}. {inputs, plural, =0 {No inputs} one {# input} other {# inputs}}, {outputs, plural, =0 {no outputs} one {# output} other {# outputs}}.',
      'Charts.NodeEditor.Pin.Input.Label': '{node} input {pin}',
      'Charts.NodeEditor.Pin.Output.Label': '{node} output {pin}. Enter to start a wire.',
      'Charts.NodeEditor.Status.Pending': 'Pick an input pin to finish the wire (Esc cancels)',
      'Charts.NodeEditor.Status.Connected': 'Connected',
      'Charts.NodeEditor.Error.Unknown': 'Unknown node',
      'Charts.NodeEditor.Error.Direction': 'Wires go from an output to an input',
      'Charts.NodeEditor.Error.Duplicate': 'Already connected',
      'Charts.NodeEditor.Error.Type': 'Pin types do not match',
      'Charts.NodeEditor.Error.Loop': 'That would create a loop',
      'Charts.NodeEditor.Minimap.Label': 'Minimap. Click to move the view.',
      'Charts.NodeEditor.Toolbar.Label': 'Graph tools',
      'Charts.NodeEditor.Toolbar.Undo.Label': 'Undo',
      'Charts.NodeEditor.Toolbar.Redo.Label': 'Redo',
      'Charts.NodeEditor.Toolbar.ZoomIn.Label': 'Zoom in',
      'Charts.NodeEditor.Toolbar.ZoomOut.Label': 'Zoom out',
      'Charts.NodeEditor.Toolbar.Fit.Label': 'Fit to view',
      'Charts.NodeEditor.Shortcuts.Hint':
        'Shift-click or Shift-drag: select · Ctrl+A: all · Ctrl+C, Ctrl+V, Ctrl+D: copy, paste, duplicate · Delete: remove',
      'Charts.NodeEditor.Add.Label': 'Add node',
      'Charts.NodeEditor.Add.Search.Label': 'Search for a node',
      'Charts.NodeEditor.Add.Empty': 'No node matches',
      'Charts.NodeEditor.Close.Label': 'Close',
      'Charts.NodeEditor.Menu.Canvas.Label': 'Graph actions',
      'Charts.NodeEditor.Menu.Node.Label': 'Node actions',
      'Charts.NodeEditor.Menu.Wire.Label': 'Wire actions',
      'Charts.NodeEditor.Menu.Pin.Label': 'Pin actions',
      'Charts.NodeEditor.Action.Add.Label': 'Add node',
      'Charts.NodeEditor.Action.Duplicate.Label': 'Duplicate',
      'Charts.NodeEditor.Action.Delete.Label': 'Delete',
      'Charts.NodeEditor.Action.InsertOnWire.Label': 'Insert node on wire',
      'Charts.NodeEditor.Action.DeleteWire.Label': 'Delete wire',
      'Charts.NodeEditor.Action.Disconnect.Label': 'Disconnect pin',
      'Charts.NodeEditor.Status.Added': 'Node added',

      'Charts.Zoom.Hint.Label': '{label}. Ctrl and wheel to zoom, arrows to pan, 0 to reset.',

      'Charts.ForceGraph.View.Label': 'View',
      'Charts.ForceGraph.Graph.Label': 'Graph',
      'Charts.ForceGraph.List.Label': 'List',
      'Charts.ForceGraph.Table.Caption': '{title}: nodes and their links',
      'Charts.ForceGraph.Table.Node.Label': 'Node',
      'Charts.ForceGraph.Table.Links.Label': 'Links',
      'Charts.ForceGraph.Table.LinkedTo.Label': 'Linked to',
      'Charts.ForceGraph.Node.Label':
        '{label}, {count, plural, =0 {no links} one {# link} other {# links}}. Enter to highlight neighbours.',

      'Charts.Bar.Value.Label': 'Value',
      'Charts.Bar.Item.Label': '{label}: {value}',

      'Charts.Donut.Value.Label': 'Value',
      'Charts.Donut.Share.Label': 'Share',
      'Charts.Donut.Summary.Label': '{title}: {values}',
      'Charts.Donut.Slice.Label': '{label}: {value}',
      'Charts.Donut.Total.Label': 'Total',

      'Charts.Heatmap.Day.Label': 'Day',
      'Charts.Heatmap.Day.Mon': 'Mon',
      'Charts.Heatmap.Day.Tue': 'Tue',
      'Charts.Heatmap.Day.Wed': 'Wed',
      'Charts.Heatmap.Day.Thu': 'Thu',
      'Charts.Heatmap.Day.Fri': 'Fri',
      'Charts.Heatmap.Day.Sat': 'Sat',
      'Charts.Heatmap.Day.Sun': 'Sun',
      'Charts.Heatmap.Peak.Label': '{title}, busiest {day} {hour}',
      'Charts.Heatmap.Cell.Label': '{day} {hour}: {value}{unit}',
      'Charts.Heatmap.Tip.Title': '{day} {hour}',

      'Charts.Map.Region.Label': 'Region',
      'Charts.Map.Value.Label': 'Value',
      'Charts.Map.Area.Label': '{name}: {value}{unit}',

      'Charts.XY.Chart.Label': '{title} chart',
      'Charts.XY.X.Label': 'X',
      'Charts.XY.Summary.Label': '{title}: {names}',

      'Charts.Stat.Good.Label': 'OK',
      'Charts.Stat.Warn.Label': 'Warning',
      'Charts.Stat.Bad.Label': 'Critical',
      'Charts.Stat.Delta.Better': 'better than the previous period',
      'Charts.Stat.Delta.Worse': 'worse than the previous period',

      'Charts.Shell.Table.Label': 'Data table: {title}',

      'Charts.Demo.XY.Title': 'Visits per hour',
      'Charts.Demo.Bars.Title': 'Orders per weekday',
      'Charts.Demo.Donut.Title': 'Traffic sources',
      'Charts.Demo.Heat.Title': 'Activity by day and hour',
      'Charts.Demo.Heat.Unit': ' events',
      'Charts.Demo.Map.Title': 'Sample regions by value',
      'Charts.Demo.Force.Title': 'App relations',
      'Charts.Demo.Stats.Users.Label': 'Active users',
      'Charts.Demo.Stats.Errors.Label': 'Error rate',
      'Charts.Demo.Stats.Trend.Label': 'Trend, rising',
      'Charts.Demo.Meters.Cpu.Label': 'CPU',
      'Charts.Demo.Meters.Memory.Label': 'Memory',
      'Charts.Demo.Meters.Disk.Label': 'Disk',
      'Charts.Demo.Perf.Quality.Label': 'Quality: {level}',

      'Charts.Variants.XyLine.Name': 'Line',
      'Charts.Variants.XyLine.Note':
        'Crosshair tooltip, legend toggles, Ctrl+wheel/pinch/drag zoom, arrow keys, table twin.',
      'Charts.Variants.BarsVertical.Name': 'Vertical bars',
      'Charts.Variants.BarsVertical.Note':
        '4px rounded data ends on the baseline, focusable bars with a tooltip.',
      'Charts.Variants.DonutRing.Name': 'Ring',
      'Charts.Variants.DonutRing.Note':
        'Full ring with the total in the centre; hover or focus a slice to read it.',
      'Charts.Variants.HeatmapCells.Name': 'Cells 7x24',
      'Charts.Variants.HeatmapCells.Note':
        'Day by hour grid, arrow-key navigation between cells, table twin.',
      'Charts.Variants.Map2d.Name': 'Choropleth',
      'Charts.Variants.Map2d.Note':
        'Flat regions shaded by value, keyboard focus per region, table twin.',
      'Charts.Variants.StatTiles.Name': 'Tiles and sparklines',
      'Charts.Variants.StatTiles.Note':
        'Headline number, delta with arrow and text, sparkline with an end dot.',
      'Charts.Variants.StatMeters.Name': 'Meters',
      'Charts.Variants.StatMeters.Note':
        'Threshold meters; status uses an icon and a label as well as colour.',
      'Charts.Variants.PerfFull.Name': 'Full',
      'Charts.Variants.PerfFull.Note':
        'KPIs, frame timeline, flamegraph-lite, self-time table, auto quality advisor with Undo.',
      'Charts.Variants.QualitySimple.Name': 'Preset only',
      'Charts.Variants.QualitySimple.Note':
        'Just the preset and the status line of what auto resolved to.',
      'Charts.Variants.NodesCalm.Name': 'Calm',
      'Charts.Variants.NodesCalm.Note':
        'Neutral nodes and wires; pan, pins, minimap, loop check, semantic zoom, undo.',
      'Charts.Variants.ForceGraph.Name': 'Graph',
      'Charts.Variants.ForceGraph.Note':
        'Force layout with drag-to-pin and neighbour highlight; switch to the list any time.',
    },
  ),
);

export const { useT } = createI18n(chartsMessages);

export type ChartsMsgKey = keyof typeof chartsMessages.fr;
