/**
 * Toolbar.tsx: the top bar of the builder with the project-level actions.
 *
 * Where it lives: apps/builder/src, across the top of App.tsx.
 * Problem: the page-wide choices (undo, redo, device width, theme, skin, the project name) and the
 * import and export actions must always be one click away, not buried in a menu.
 * What it does: undo and redo (store.ts history), the device switch (mobile, tablet, desktop
 * widths from model.ts), theme and skin pickers (tokens.ts), export as HTML or JSON, import of a
 * JSON file, a live preview (preview.ts), and the help dialog.
 * Gotcha: import replaces the whole project through parseProject, so an invalid file is rejected
 * before it can overwrite the page. Each button shows its keyboard shortcut in its tooltip.
 */
import { EconomyButton } from '@apds/adaptive';
import { BuildCi } from '@apds/shell';
import {
  Check,
  CloudOff,
  Code2,
  ExternalLink,
  FileDown,
  FilePlus2,
  FileUp,
  Keyboard,
  Loader2,
  Monitor,
  Moon,
  Palette as PaletteIcon,
  Redo2,
  Smartphone,
  Sun,
  Tablet,
  Undo2,
} from 'lucide-react';
import { useRef } from 'react';
import { downloadHtml, downloadJson, importJson } from './export';
import { type Device, emptyProject } from './model';
import { openPreview } from './preview';
import { useBuilder } from './store';
import { SKINS } from './tokens';

const DEVICE_ICON = { mobile: Smartphone, tablet: Tablet, desktop: Monitor } as const;

interface Props {
  onHelp: () => void;
  onNotice: (msg: string) => void;
}

export function Toolbar({ onHelp, onNotice }: Props) {
  const { project, device, setDevice, undo, redo, past, future, meta, saved, load } = useBuilder();
  const file = useRef<HTMLInputElement>(null);

  const onImport = async (f: File | undefined) => {
    if (!f) return;
    const r = importJson(await f.text());
    if (r.ok) {
      load(r.project);
      onNotice(`Imported ${r.project.name}`);
    } else onNotice(`Import failed: ${r.error}`);
    if (file.current) file.current.value = '';
  };

  const SavedIcon = saved === 'saving' ? Loader2 : saved === 'error' ? CloudOff : Check;

  return (
    <header className="ab-toolbar" role="toolbar" aria-label="Builder">
      <a className="ab-brand" href="/design/" title="Back to the APDS wiki">
        <PaletteIcon size={16} aria-hidden /> Builder
      </a>
      <div className="ab-group-btns">
        <button
          type="button"
          aria-label="Undo"
          title="Undo (Ctrl+Z)"
          onClick={undo}
          disabled={!past.length}
        >
          <Undo2 size={16} aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Redo"
          title="Redo (Ctrl+Shift+Z)"
          onClick={redo}
          disabled={!future.length}
        >
          <Redo2 size={16} aria-hidden />
        </button>
      </div>
      {/* biome-ignore lint/a11y/useSemanticElements: a flex toolbar group, fieldset would need resets */}
      <div className="ab-group-btns" role="group" aria-label="Frame size">
        {(Object.keys(DEVICE_ICON) as Device[]).map((d) => {
          const I = DEVICE_ICON[d];
          return (
            <button
              type="button"
              key={d}
              aria-label={`${d} frame`}
              aria-pressed={device === d}
              title={`${d} frame`}
              onClick={() => setDevice(d)}
            >
              <I size={16} aria-hidden />
            </button>
          );
        })}
      </div>
      <div className="ab-group-btns">
        <button
          type="button"
          aria-label={project.theme === 'dark' ? 'Switch to light' : 'Switch to dark'}
          title="Light or dark"
          onClick={() => meta({ theme: project.theme === 'dark' ? 'light' : 'dark' })}
        >
          {project.theme === 'dark' ? (
            <Moon size={16} aria-hidden />
          ) : (
            <Sun size={16} aria-hidden />
          )}
        </button>
        <label className="ab-select">
          <PaletteIcon size={14} aria-hidden />
          <select
            aria-label="Skin"
            value={project.skin}
            onChange={(e) => meta({ skin: e.target.value as typeof project.skin })}
          >
            {SKINS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <span className="ab-spacer" />
      <span className="ab-saved" role="status" data-state={saved}>
        <SavedIcon size={14} aria-hidden className={saved === 'saving' ? 'spin' : undefined} />
        {saved === 'saving' ? 'Saving' : saved === 'error' ? 'Not saved' : 'Saved locally'}
      </span>
      <div className="ab-group-btns">
        <button
          type="button"
          aria-label="New page"
          title="New page"
          onClick={() => {
            if (window.confirm('Start a new page? Undo can bring this one back.')) {
              useBuilder.getState().commit(emptyProject());
              useBuilder.getState().select(null);
            }
          }}
        >
          <FilePlus2 size={16} aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Import JSON"
          title="Import JSON"
          onClick={() => file.current?.click()}
        >
          <FileUp size={16} aria-hidden />
        </button>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          hidden
          data-testid="import-file"
          onChange={(e) => onImport(e.target.files?.[0])}
        />
        <button
          type="button"
          aria-label="Export JSON"
          title="Export JSON"
          onClick={() => downloadJson(project)}
        >
          <Code2 size={16} aria-hidden /> JSON
        </button>
        <button
          type="button"
          aria-label="Export HTML"
          title="Export HTML (Ctrl+E)"
          onClick={() => downloadHtml(project)}
        >
          <FileDown size={16} aria-hidden /> HTML
        </button>
        <button
          type="button"
          aria-label="Open preview"
          title="Live preview (Ctrl+Shift+P)"
          onClick={() => !openPreview() && onNotice('Allow popups to open the preview')}
        >
          <ExternalLink size={16} aria-hidden /> Preview
        </button>
        <button
          type="button"
          aria-label="Keyboard shortcuts"
          title="Shortcuts (?)"
          onClick={onHelp}
        >
          <Keyboard size={16} aria-hidden />
        </button>
        <BuildCi />
        <EconomyButton />
      </div>
    </header>
  );
}
