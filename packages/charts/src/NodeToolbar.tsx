// biome-ignore-all lint/a11y: toolbar and status roles are explicit, as in NodeEditor
import {
  Copy,
  Download,
  Maximize2,
  Network,
  Pencil,
  Play,
  Plus,
  Redo2,
  Square,
  StepForward,
  Trash2,
  Undo2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { useT } from './catalog';
import type { ImportErrorCode, Workflow } from './workflowStore';

const btn =
  'apc-focus inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-[var(--ap-radius-md)] sm:min-h-8 sm:min-w-0 sm:justify-start border border-[var(--ap-border)] px-2.5 text-sm text-[var(--ap-text)] enabled:hover:bg-[var(--ap-border)] disabled:opacity-40';

/** Callbacks for the workflow bar. The bar holds no data: the caller owns the store. */
export interface WorkflowBarProps {
  workflows: Workflow[];
  currentId: string | null;
  onSelect: (id: string) => void;
  onNew: (name: string) => void;
  onDuplicate: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
  onExport: () => void;
  /** Receives the file text and the name to give the imported workflow. */
  onImport: (text: string, name: string) => void;
  /** Last import failure, shown in words. Cleared by the caller on the next success. */
  importError?: ImportErrorCode | null;
}

/**
 * WorkflowBar: name field, workflow picker and the actions on the current workflow.
 * Delete asks for a second click on a confirm button and never removes on the first click.
 */
export function WorkflowBar({
  workflows,
  currentId,
  onSelect,
  onNew,
  onDuplicate,
  onRename,
  onDelete,
  onExport,
  onImport,
  importError,
}: WorkflowBarProps) {
  const t = useT();
  const current = workflows.find((w) => w.id === currentId);
  const [name, setName] = useState(current?.name ?? '');
  const [confirming, setConfirming] = useState(false);
  const pick = (id: string) => {
    setConfirming(false);
    onSelect(id);
    setName(workflows.find((w) => w.id === id)?.name ?? '');
  };
  const importFile = async (file: File) => {
    onImport(await file.text(), file.name.replace(/\.json$/i, ''));
  };
  return (
    <div
      className="flex flex-wrap items-center gap-1"
      role="toolbar"
      aria-label={t('Charts.NodeEditor.Workflow.Label')}
    >
      <label className="sr-only" htmlFor="apc-workflow-name">
        {t('Charts.NodeEditor.Workflow.Name.Label')}
      </label>
      <input
        id="apc-workflow-name"
        className="apc-focus h-11 min-w-0 basis-full rounded border border-[var(--ap-border)] sm:h-7 sm:w-40 sm:basis-auto sm:flex-none bg-transparent px-2 text-sm sm:text-xs text-[var(--ap-text)]"
        title={name}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <label className="sr-only" htmlFor="apc-workflow-picker">
        {t('Charts.NodeEditor.Workflow.Picker.Label')}
      </label>
      <select
        id="apc-workflow-picker"
        className="apc-focus h-11 shrink-0 rounded border border-[var(--ap-border)] bg-transparent px-1 text-sm sm:h-7 sm:text-xs text-[var(--ap-text)]"
        value={currentId ?? ''}
        onChange={(e) => pick(e.target.value)}
      >
        {workflows.map((w) => (
          <option key={w.id} value={w.id}>
            {w.name}
          </option>
        ))}
      </select>
      <button
        type="button"
        className={btn}
        aria-label={t('Charts.NodeEditor.Workflow.New.Label')}
        onClick={() => onNew(name)}
      >
        <Plus size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={btn}
        aria-label={t('Charts.NodeEditor.Workflow.Duplicate.Label')}
        disabled={!current}
        onClick={onDuplicate}
      >
        <Copy size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={btn}
        aria-label={t('Charts.NodeEditor.Workflow.Rename.Label')}
        disabled={!current}
        onClick={() => onRename(name)}
      >
        <Pencil size={15} aria-hidden="true" />
      </button>
      {confirming ? (
        <>
          <button
            type="button"
            className="apc-focus inline-flex min-h-11 items-center gap-1 rounded px-2 text-sm sm:h-7 sm:min-h-0 sm:text-xs text-[var(--ap-text)] hover:bg-[var(--ap-border)] active:bg-[color-mix(in_srgb,var(--ap-border),var(--ap-text)_14%)]"
            onClick={() => {
              setConfirming(false);
              onDelete();
            }}
          >
            <Trash2 size={14} aria-hidden="true" />
            {t('Charts.NodeEditor.Workflow.DeleteConfirm.Label')}
          </button>
          <button
            type="button"
            className={btn}
            aria-label={t('Charts.NodeEditor.Workflow.Cancel.Label')}
            onClick={() => setConfirming(false)}
          >
            <X size={15} aria-hidden="true" />
          </button>
        </>
      ) : (
        <button
          type="button"
          className={btn}
          aria-label={t('Charts.NodeEditor.Workflow.Delete.Label')}
          disabled={!current}
          onClick={() => setConfirming(true)}
        >
          <Trash2 size={15} aria-hidden="true" />
        </button>
      )}
      <button
        type="button"
        className={btn}
        aria-label={t('Charts.NodeEditor.Workflow.Export.Label')}
        disabled={!current}
        onClick={onExport}
      >
        <Download size={15} aria-hidden="true" />
      </button>
      <label
        className={`${btn} cursor-pointer`}
        title={t('Charts.NodeEditor.Workflow.Import.Label')}
      >
        <Upload size={15} aria-hidden="true" />
        <span className="sr-only">{t('Charts.NodeEditor.Workflow.Import.Label')}</span>
        <input
          type="file"
          accept="application/json,.json"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void importFile(file);
          }}
        />
      </label>
      {importError && (
        <span role="alert" className="text-xs text-[var(--ap-text-muted)]">
          {t(
            importError === 'json'
              ? 'Charts.NodeEditor.Workflow.Error.Json'
              : importError === 'graph'
                ? 'Charts.NodeEditor.Workflow.Error.Graph'
                : 'Charts.NodeEditor.Workflow.Error.Name',
          )}
        </span>
      )}
    </div>
  );
}

export function NodeToolbar({
  readOnly,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onZoom,
  onFit,
  onLayout,
  onRun,
  onRunNode,
  onStop,
  status,
  leading,
}: {
  readOnly?: boolean;
  /** Menu triggers (File, Edit) that share this one row, before the run and history buttons. */
  leading?: ReactNode;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onZoom: (factor: number) => void;
  onFit: () => void;
  /** Tidy the graph into columns by wire depth. Hidden when not given or read-only. */
  onLayout?: () => void;
  /** Run controls render only when their handler is given: no dead buttons. */
  onRun?: () => void;
  onRunNode?: () => void;
  onStop?: () => void;
  /** Already translated status line. */
  status: string;
}) {
  const t = useT();
  const button = (label: string, icon: ReactNode, onClick: () => void, disabled = false) => (
    <button
      type="button"
      className={btn}
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      <span aria-hidden="true" className="inline-flex">
        {icon}
      </span>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
  const hasRun = Boolean(onRun || onRunNode || onStop);
  return (
    <div
      className="flex flex-wrap items-center gap-1.5"
      role="toolbar"
      aria-label={t('Charts.NodeEditor.Toolbar.Label')}
    >
      {leading}
      {leading && <span aria-hidden="true" className="mx-1 h-5 w-px bg-[var(--ap-border)]" />}
      {onRun && button(t('Charts.NodeEditor.Toolbar.Run.Label'), <Play size={15} />, onRun)}
      {onRunNode &&
        button(t('Charts.NodeEditor.Toolbar.RunNode.Label'), <StepForward size={15} />, onRunNode)}
      {onStop && button(t('Charts.NodeEditor.Toolbar.Stop.Label'), <Square size={15} />, onStop)}
      {hasRun && !readOnly && (
        <span aria-hidden="true" className="mx-1 h-5 w-px bg-[var(--ap-border)]" />
      )}
      {!readOnly && (
        <>
          {button(t('Charts.NodeEditor.Toolbar.Undo.Label'), <Undo2 size={15} />, onUndo, !canUndo)}
          {button(t('Charts.NodeEditor.Toolbar.Redo.Label'), <Redo2 size={15} />, onRedo, !canRedo)}
        </>
      )}
      {onLayout &&
        !readOnly &&
        button(t('Charts.NodeEditor.Toolbar.Layout.Label'), <Network size={15} />, onLayout)}
      {button(t('Charts.NodeEditor.Toolbar.Fit.Label'), <Maximize2 size={15} />, onFit)}
      {button(t('Charts.NodeEditor.Toolbar.ZoomIn.Label'), <ZoomIn size={15} />, () =>
        onZoom(1.25),
      )}
      {button(t('Charts.NodeEditor.Toolbar.ZoomOut.Label'), <ZoomOut size={15} />, () =>
        onZoom(0.8),
      )}
      <span role="status" className="ml-auto text-xs text-[var(--ap-text-muted)]">
        {status}
      </span>
    </div>
  );
}
