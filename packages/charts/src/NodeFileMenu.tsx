/**
 * NodeFileMenu.tsx: the Fichier and Édition menus of the node editor toolbar.
 *
 * Context: NodeEditor.tsx renders this above the canvas and passes its own handlers, so the
 * menu only asks and reports; the editor owns the graph and its history (undo stays one step).
 * What it does: New, Export JSON, Export image (SVG), Import JSON (validated by parseGraph, with
 * a confirm popup before the current graph is replaced); Edit: undo, redo, select all, duplicate,
 * delete. New and Import replace the graph through onReplace, which the editor records in history.
 */
import { Dialog } from '@blue-design/ui';
import {
  Check,
  CheckSquare,
  Copy,
  Download,
  FileImage,
  FilePlus,
  Redo2,
  Trash2,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { type ChartsMsgKey, useT } from './catalog';
import { exportSvg, parseGraph, serializeGraph } from './graphIO';
import type { Graph } from './graphModel';
import { NodeMenuDropdown } from './NodeMenuDropdown';

const ICON = 15;

/** Save a text file through a temporary link, the way every browser download works. */
function downloadText(name: string, text: string, mime: string) {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

const IMPORT_ERROR: Record<'json' | 'shape' | 'wire', ChartsMsgKey> = {
  json: 'Charts.NodeEditor.Import.Error.Json',
  shape: 'Charts.NodeEditor.Import.Error.Shape',
  wire: 'Charts.NodeEditor.Import.Error.Wire',
};

export function NodeFileMenu({
  graph,
  hasSelection,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onSelectAll,
  onDuplicate,
  onDelete,
  onReplace,
}: {
  graph: Graph;
  hasSelection: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onSelectAll: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  /** Replaces the whole graph. The editor records it in history so undo brings the old one back. */
  onReplace: (next: Graph) => void;
}) {
  const t = useT();
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Graph | null>(null);
  const [error, setError] = useState<ChartsMsgKey | null>(null);

  const pick = (id: string) => {
    if (id === 'new') setPending({ nodes: [], edges: [] });
    if (id === 'import') input.current?.click();
    if (id === 'export-json')
      downloadText('graphe.json', serializeGraph(graph), 'application/json');
    if (id === 'export-svg') downloadText('graphe.svg', exportSvg(graph), 'image/svg+xml');
    if (id === 'undo') onUndo();
    if (id === 'redo') onRedo();
    if (id === 'select-all') onSelectAll();
    if (id === 'duplicate') onDuplicate();
    if (id === 'delete') onDelete();
  };

  const readFile = async (file: File) => {
    const result = parseGraph(await file.text());
    if (!result.ok) {
      setError(IMPORT_ERROR[result.error]);
      return;
    }
    setError(null);
    setPending(result.graph);
  };

  const fileItems = [
    { id: 'new', label: t('Charts.NodeEditor.File.New.Label'), icon: <FilePlus size={ICON} /> },
    {
      id: 'export-json',
      label: t('Charts.NodeEditor.File.ExportJson.Label'),
      icon: <Download size={ICON} />,
      separatorBefore: true,
    },
    {
      id: 'export-svg',
      label: t('Charts.NodeEditor.File.ExportImage.Label'),
      icon: <FileImage size={ICON} />,
    },
    {
      id: 'import',
      label: t('Charts.NodeEditor.File.ImportJson.Label'),
      icon: <Upload size={ICON} />,
    },
  ];
  const editItems = [
    {
      id: 'undo',
      label: t('Charts.NodeEditor.Toolbar.Undo.Label'),
      icon: <Undo2 size={ICON} />,
      disabled: !canUndo,
    },
    {
      id: 'redo',
      label: t('Charts.NodeEditor.Toolbar.Redo.Label'),
      icon: <Redo2 size={ICON} />,
      disabled: !canRedo,
    },
    {
      id: 'select-all',
      label: t('Charts.NodeEditor.Edit.SelectAll.Label'),
      icon: <CheckSquare size={ICON} />,
      separatorBefore: true,
    },
    {
      id: 'duplicate',
      label: t('Charts.NodeEditor.Action.Duplicate.Label'),
      icon: <Copy size={ICON} />,
      disabled: !hasSelection,
    },
    {
      id: 'delete',
      label: t('Charts.NodeEditor.Action.Delete.Label'),
      icon: <Trash2 size={ICON} />,
      disabled: !hasSelection,
      danger: true,
    },
  ];

  return (
    <div className="contents">
      <NodeMenuDropdown
        label={t('Charts.NodeEditor.File.Menu.Label')}
        icon={<FilePlus size={ICON} />}
        items={fileItems}
        onPick={pick}
      />
      <NodeMenuDropdown
        label={t('Charts.NodeEditor.Edit.Menu.Label')}
        icon={<Copy size={ICON} />}
        items={editItems}
        onPick={pick}
      />
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        className="hidden"
        aria-label={t('Charts.NodeEditor.File.ImportJson.Label')}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void readFile(file);
        }}
      />
      <Dialog
        open={error !== null}
        onClose={() => setError(null)}
        title={t('Charts.NodeEditor.File.ImportJson.Label')}
        footer={
          <button
            type="button"
            className="apc-focus inline-flex items-center gap-2 rounded-[var(--ap-radius-md)] border border-[var(--ap-border)] px-3 py-1.5 text-sm"
            onClick={() => setError(null)}
          >
            <X size={14} aria-hidden />
            {t('Charts.NodeEditor.File.Replace.Cancel')}
          </button>
        }
      >
        <p role="alert" className="text-sm">
          {error ? t(error) : null}
        </p>
      </Dialog>
      <Dialog
        open={pending !== null}
        onClose={() => setPending(null)}
        title={t('Charts.NodeEditor.File.Replace.Title')}
        footer={
          <>
            <button
              type="button"
              className="apc-focus inline-flex items-center gap-2 rounded-[var(--ap-radius-md)] border border-[var(--ap-border)] px-3 py-1.5 text-sm"
              onClick={() => setPending(null)}
            >
              <X size={14} aria-hidden />
              {t('Charts.NodeEditor.File.Replace.Cancel')}
            </button>
            <button
              type="button"
              className="apc-focus inline-flex items-center gap-2 rounded-[var(--ap-radius-md)] bg-[var(--ap-accent)] px-3 py-1.5 text-sm text-[var(--ap-bg)]"
              onClick={() => {
                if (pending) onReplace(pending);
                setPending(null);
              }}
            >
              <Check size={14} aria-hidden />
              {t('Charts.NodeEditor.File.Replace.Confirm')}
            </button>
          </>
        }
      >
        <p className="text-sm">{t('Charts.NodeEditor.File.Replace.Body')}</p>
      </Dialog>
    </div>
  );
}
