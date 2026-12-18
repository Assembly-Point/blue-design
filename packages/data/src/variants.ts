/**
 * variants.ts: the catalogue of every @blue-design/data variant, each with a name and a short note.
 *
 * Context: Blue Design documents each component in several variants (a dense table, a card grid, a
 * spreadsheet view, a docked or floating inspector). apps/builder finds every variants file under
 * packages by glob and lists these entries, so this file is the list for @blue-design/data.
 * What it implements: VariantMeta (id, component name, variant name, a one-line note and a render
 * function) and the variants array. Each render returns a demo from demos.tsx.
 * Gotcha: keep the ids unique, since other pages link to them, and add every new variant here or
 * it will be missing from the builder.
 */
import { createElement, type ReactNode } from 'react';
import {
  CalendarDemo,
  CardGridDemo,
  InspectorDemo,
  JobPipelineDemo,
  JobQueueDemo,
  KanbanDemo,
  LedgerDemo,
  TreeDemo,
  WatchedFolderDemo,
} from './demos/componentDemos';
import { GanttStressDemo } from './demos/ganttStress';

export interface VariantMeta {
  id: string;
  component: string;
  name: string;
  note: string;
  render: () => ReactNode;
}

export const variants: VariantMeta[] = [
  {
    id: 'data-table-ledger',
    component: 'DataTable',
    name: 'Ledger',
    note: 'Dense ruled rows, grouped sections, inline edit, 10,000 rows virtualised, sort icons on every header.',
    render: () => createElement(LedgerDemo),
  },
  {
    id: 'data-card-grid-selectable',
    component: 'CardGrid',
    name: 'Selectable cards',
    note: 'Cards that select like files: click, shift and ctrl selection, arrow keys, Enter to open, Ctrl+A, and a selection count.',
    render: () => createElement(CardGridDemo),
  },
  {
    id: 'tree-outline',
    component: 'Tree',
    name: 'Outline',
    note: 'Indented hierarchy with eye and lock on the right, filter, breadcrumb, expand-all toggle, drag reorder.',
    render: () => createElement(TreeDemo, { variant: 'outline' }),
  },
  {
    id: 'inspector-docked',
    component: 'Inspector',
    name: 'Docked',
    note: 'Right-hand column with accordion sections; controls are inferred from the Zod component.',
    render: () => createElement(InspectorDemo, { variant: 'docked' }),
  },
  {
    id: 'kanban-lanes',
    component: 'Kanban',
    name: 'Lanes',
    note: 'Side-by-side columns, drag and drop, plus move buttons for keyboard users.',
    render: () => createElement(KanbanDemo, { variant: 'lanes' }),
  },
  {
    id: 'job-pipeline-stages',
    component: 'JobPipeline',
    name: 'Stages',
    note: 'One row per job, one segment per stage with its state in text and icon, Pause, Resume and Stop with icons, the rate per minute under the stages, and the watched-folder card with its interval beside them.',
    render: () => createElement(JobPipelineDemo),
  },
  {
    id: 'job-queue-panel',
    component: 'JobQueue',
    name: 'Panel',
    note: 'Status line, four stat tiles, progress with percent and rate, pause, resume and stop with icons, and retry on failed jobs.',
    render: () => createElement(JobQueueDemo),
  },
  {
    id: 'watched-folder-card',
    component: 'WatchedFolder',
    name: 'Card',
    note: 'Folder path with middle truncation and copy, interval select, active pill, enable switch, Scan now with a running state, last scan and error.',
    render: () => createElement(WatchedFolderDemo),
  },
  {
    id: 'gantt-stress-500',
    component: 'Gantt',
    name: '500 tasks',
    note: 'Five hundred tasks in ten sections; only the rows near the viewport are drawn, with the ruler pinned.',
    render: () => createElement(GanttStressDemo),
  },
  {
    id: 'calendar-month-week',
    component: 'Calendar',
    name: 'Month and week',
    note: 'Month grid or week view driven by the same task entities.',
    render: () => createElement(CalendarDemo),
  },
];
