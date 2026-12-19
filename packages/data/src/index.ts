/**
 * index.ts: public entry point of @blue-design/data, the data views and entity store every Blue Design app reuses.
 *
 * Context: packages/data gives apps their lists and records: tables, card grids, sheets, kanban,
 * calendar, gantt, mind map, tree and inspector, all built on one entity store. Apps import from
 * '@blue-design/data' and do not reach into src/ files, so this barrel is the contract they see.
 * What it exports: the views and their props, the shared table and tree rules, the entity store
 * (defineEntity, createWorld, useQuery and persistWorld), and the field description used by the
 * Inspector.
 * Gotcha: a new public symbol must be re-exported here, or no app can import it.
 */

export * from '@blue-design/core/share';
export * from './board-model';
export { Calendar, type CalendarProps } from './Calendar';
export { CardGrid } from './CardGrid';
export { DataTable } from './DataTable';
export { type DocumentLabels, type DocumentProps, Documents } from './Documents';
export {
  type DocumentState,
  emptyDocument,
  readDocument,
  sanitizeHtml,
  wordCount,
  writeDocument,
} from './document-model';
export {
  type Bag,
  type ComponentMap,
  createWorld,
  defineEntity,
  type Entity,
  type EntityDef,
  flatten,
  type Query,
  runQuery,
  useQuery,
  type World,
} from './entity';
export { type KeyValueStore, persistWorld, restoreWorld } from './entity-store';
export {
  coerceField,
  type FieldSpec,
  type FieldType,
  fieldsFromSchema,
  type SectionSpec,
} from './fields';
export { Gantt, type GanttLabels, type GanttProps } from './Gantt';
export {
  type BarEdge,
  type GanttBar,
  type GanttSegment,
  type GanttTask,
  ganttBars,
  ganttRange,
  moveBar,
  resizeBar,
} from './gantt-model';
export { Hierarchy, type HierarchyProps, type HierarchyRow } from './Hierarchy';
export * from './hierarchy-model';
export { ImageViewer, type ImageViewerProps, type ViewerImage } from './ImageViewer';
export { FieldControl, Inspector, type InspectorProps } from './Inspector';
export {
  actualSizeZoom,
  boxPercent,
  clampViewZoom,
  counterParts,
  FIT_STATE,
  type ImageLayer,
  type ImageViewState,
  type LayerBox,
  type Rotation,
  rotateBy,
  toggleImageLayer,
  visibleBoxes,
  visibleCount,
  wrapIndex,
  zoomStep,
} from './image-view-model';
export { JobPipeline, type JobPipelineProps } from './JobPipeline';
export { JobQueue, type JobQueueProps } from './JobQueue';
export {
  type JobCounts,
  type JobStatusKey,
  jobCounts,
  jobPercent,
  jobRatePerMinute,
  jobStatus,
} from './job-model';
export { Kanban, type KanbanColumn, type KanbanProps } from './Kanban';
export { MindMap, type MindMapLabels, type MindMapProps } from './MindMap';
export { layoutMindMap, type MindNode, type MindPlaced } from './mindmap-model';
export { ProgressRing, type ProgressRingProps } from './ProgressRing';
export {
  canRun,
  type PipelineJob,
  type PipelineStage,
  pipelineStageCounts,
  type RunAction,
  type RunState,
  runTransition,
  type StageCounts,
  type StageState,
} from './pipeline-model';
export * from './planner/planner-exports';
export { Queue, type QueueProps, type QueueState } from './Queue';
export {
  cancelQueueItem,
  moveQueueItem,
  partitionQueue,
  type QueueItem,
  type QueuePartition,
  type QueueStatus,
} from './queue-model';
export { ShareList, type ShareListProps } from './ShareList';
export { SheetTable } from './SheetTable';
export { Tree, type TreeProps } from './Tree';
export { groupRows, type TriageAction, TriageList, type TriageListProps } from './TriageList';
export * from './table-model';
export { SortHeader } from './table-parts';
export * from './tree-model';
export { type DataTableProps, useDataTable } from './use-data-table';
export { ViewTabs, type ViewTabsProps } from './ViewTabs';
export * from './verdict';
export * from './view-tabs';
export { WatchedFolder, type WatchedFolderProps } from './WatchedFolder';
export * from './watched-folder-model';
