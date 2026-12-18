// biome-ignore-all lint/a11y: toolbar and status roles are explicit, as in NodeEditor
import {
  Copy,
  Download,
  Maximize2,
  Pencil,
  Plus,
  Redo2,
  Trash2,
  Undo2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useState } from 'react';
import { useT } from './catalog';
import type { ImportErrorCode, Workflow } from './workflowStore';

const btn =
  'apc-focus inline-flex h-7 w-7 items-center justify-center rounded text-[var(--ap-text)] enabled:hover:bg-[var(--ap-border)] disabled:opacity-40';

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
        className="apc-focus h-7 w-40 rounded border border-[var(--ap-border)] bg-transparent px-2 text-xs text-[var(--ap-text)]"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <label className="sr-only" htmlFor="apc-workflow-picker">
        {t('Charts.NodeEditor.Workflow.Picker.Label')}
      </label>
      <select
        id="apc-workflow-picker"
        className="apc-focus h-7 rounded border border-[var(--ap-border)] bg-transparent px-1 text-xs text-[var(--ap-text)]"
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
            className="apc-focus inline-flex h-7 items-center gap-1 rounded px-2 text-xs text-[var(--ap-text)] hover:bg-[var(--ap-border)]"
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
  status,
}: {
  readOnly?: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onZoom: (factor: number) => void;
  onFit: () => void;
  /** Already translated status line. */
  status: string;
}) {
  const t = useT();
  return (
    <div
      className="flex items-center gap-1"
      role="toolbar"
      aria-label={t('Charts.NodeEditor.Toolbar.Label')}
    >
      {!readOnly && (
        <>
          <button
            type="button"
            className={btn}
            aria-label={t('Charts.NodeEditor.Toolbar.Undo.Label')}
            disabled={!canUndo}
            onClick={onUndo}
          >
            <Undo2 size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={btn}
            aria-label={t('Charts.NodeEditor.Toolbar.Redo.Label')}
            disabled={!canRedo}
            onClick={onRedo}
          >
            <Redo2 size={15} aria-hidden="true" />
          </button>
        </>
      )}
      <button
        type="button"
        className={btn}
        aria-label={t('Charts.NodeEditor.Toolbar.ZoomIn.Label')}
        onClick={() => onZoom(1.25)}
      >
        <ZoomIn size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={btn}
        aria-label={t('Charts.NodeEditor.Toolbar.ZoomOut.Label')}
        onClick={() => onZoom(0.8)}
      >
        <ZoomOut size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={btn}
        aria-label={t('Charts.NodeEditor.Toolbar.Fit.Label')}
        onClick={onFit}
      >
        <Maximize2 size={15} aria-hidden="true" />
      </button>
      <span role="status" className="ml-2 text-xs text-[var(--ap-text-muted)]">
        {status}
      </span>
    </div>
  );
}
