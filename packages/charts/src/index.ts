/**
 * index.ts: public entry point of @blue-design/charts, the chart and graph kit every Blue Design app reuses.
 *
 * Context: packages/charts is one reusable package of the Blue Design monorepo. Apps import from
 * '@blue-design/charts' and do not reach into src/ files, so this barrel is the contract they see.
 * What it exports: SVG charts (XYChart, BarChart, Donut, Heatmap, Map2D, StatTile, Sparkline),
 * the NodeEditor and ForceGraph, the PerfPanel with graphics quality tuning, and the pure models
 * (scale, sort, zoom, graph, perf, quality) that are tested without a DOM.
 * Gotcha: a new public symbol must be re-exported here, or no app can import it.
 * Gotcha: useCssColor (hooks.ts) is not re-exported here, so apps cannot import it from the root.
 */
export { type Advice, type AdvisorOptions, QualityAdvisor } from './advisor';
export type { AssistantAction } from './assistantReply';
export { BarChart, BarList } from './BarChart';
export { ChartShell, Legend, type LegendItem, MarkerGlyph } from './ChartShell';
export { type Column, DataTable } from './DataTable';
export { Donut, sliceAngles } from './Donut';
export { ForceGraph } from './ForceGraph';
export * from './forceSim';
export { GraphicsQuality } from './GraphicsQuality';
export * from './graphModel';
export { DAYS, Heatmap, type HeatScale, normaliseGrid, peakCell } from './Heatmap';
export { type Size, useDprCanvas, useResizeObserver } from './hooks';
export { Map2D } from './Map2D';
export { type MapRegion, type ProjectedRegion, projectRegions } from './map2dModel';
export { type ChartMotion, useChartMotion } from './motion';
export { type AssistantChip, NodeAssistant } from './NodeAssistant';
export { type EditorTone, NodeEditor } from './NodeEditor';
export {
  NodeEditorPanel,
  type NodeEditorPanelProps,
  type PanelLog,
  type PanelTab,
} from './NodeEditorPanel';
export { NodeInspector } from './NodeInspector';
export { useNarrow } from './NodeSheet';
export { WorkflowBar, type WorkflowBarProps } from './NodeToolbar';
export { type NodeRunStatus, statusLabelKey } from './nodeStatus';
export { PerfPanel, type PerfPanelProps } from './PerfPanel';
export { PerfToolbar, type PerfToolbarProps } from './PerfToolbar';
export { heatColor, markerFor, seriesColor } from './palette';
export * from './perf';
export { perfReport, type ReportExtra, toChromeTrace, watchLongTasks } from './perfExport';
export * from './quality';
export { Scatter, type ScatterPoint, type ScatterProps } from './Scatter';
export { ringGeometry, ScoreRing, scoreLevelFor } from './ScoreRing';
export { levelFor, Meter, Sparkline, StatTile, sparkIndexAt, sparkPoints } from './Stat';
export * from './scale';
export {
  type AxisScale,
  axisDomain,
  axisTicks,
  placeLabels,
  project,
  readingOrder,
} from './scatterModel';
export { type Cell, nextSort, type SortDir, sortRows } from './sort';
export type { Datum, Series, XYData } from './types';
export {
  createWorkflowStore,
  type ImportErrorCode,
  type ImportResult,
  isGraph,
  type KeyValue,
  WORKFLOW_STORAGE_KEY,
  type Workflow as GraphWorkflow,
  type WorkflowStore,
} from './workflowStore';
export { XYChart, type XYKind } from './XYChart';
export { ZoomPan, type ZoomPanHandlers } from './ZoomPan';
export * from './zoom';
