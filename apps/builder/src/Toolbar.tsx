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
import { type MsgKey, useT } from './catalog';
import { downloadHtml, downloadJson, importJson } from './export';
import { type Device, emptyProject } from './model';
import { openPreview } from './preview';
import { useBuilder } from './store';
import { SKINS } from './tokens';

const DEVICE_ICON = { mobile: Smartphone, tablet: Tablet, desktop: Monitor } as const;
const DEVICE_KEY: Record<Device, { label: MsgKey; tooltip: MsgKey }> = {
  mobile: {
    label: 'Builder.Toolbar.Frame.Mobile.Label',
    tooltip: 'Builder.Toolbar.Frame.Mobile.Tooltip',
  },
  tablet: {
    label: 'Builder.Toolbar.Frame.Tablet.Label',
    tooltip: 'Builder.Toolbar.Frame.Tablet.Tooltip',
  },
  desktop: {
    label: 'Builder.Toolbar.Frame.Desktop.Label',
    tooltip: 'Builder.Toolbar.Frame.Desktop.Tooltip',
  },
};
const BRAND = 'Builder'; // i18n-ignore
const FORMAT_JSON = 'JSON'; // i18n-ignore
const FORMAT_HTML = 'HTML'; // i18n-ignore

interface Props {
  onHelp: () => void;
  onNotice: (msg: string) => void;
}

export function Toolbar({ onHelp, onNotice }: Props) {
  const { project, device, setDevice, undo, redo, past, future, meta, saved, load } = useBuilder();
  const file = useRef<HTMLInputElement>(null);
  const t = useT();

  const onImport = async (f: File | undefined) => {
    if (!f) return;
    const r = importJson(await f.text());
    if (r.ok) {
      load(r.project);
      onNotice(t('Builder.Notice.Imported', { name: r.project.name }));
    } else onNotice(t('Builder.Notice.ImportFailed', { error: r.error }));
    if (file.current) file.current.value = '';
  };

  const SavedIcon = saved === 'saving' ? Loader2 : saved === 'error' ? CloudOff : Check;

  return (
    <header className="ab-toolbar" role="toolbar" aria-label={t('Builder.Toolbar.Label')}>
      <div className="ab-brand">
        <PaletteIcon size={16} aria-hidden /> {BRAND}
      </div>
      <div className="ab-group-btns">
        <button
          type="button"
          aria-label={t('Builder.Toolbar.Undo.Label')}
          title={t('Builder.Toolbar.Undo.Tooltip')}
          onClick={undo}
          disabled={!past.length}
        >
          <Undo2 size={16} aria-hidden />
        </button>
        <button
          type="button"
          aria-label={t('Builder.Toolbar.Redo.Label')}
          title={t('Builder.Toolbar.Redo.Tooltip')}
          onClick={redo}
          disabled={!future.length}
        >
          <Redo2 size={16} aria-hidden />
        </button>
      </div>
      {/* biome-ignore lint/a11y/useSemanticElements: a flex toolbar group, fieldset would need resets */}
      <div className="ab-group-btns" role="group" aria-label={t('Builder.Toolbar.Frame.Label')}>
        {(Object.keys(DEVICE_ICON) as Device[]).map((d) => {
          const I = DEVICE_ICON[d];
          return (
            <button
              type="button"
              key={d}
              aria-label={t(DEVICE_KEY[d].label)}
              aria-pressed={device === d}
              title={t(DEVICE_KEY[d].tooltip)}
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
          aria-label={
            project.theme === 'dark'
              ? t('Builder.Toolbar.Theme.Light.Label')
              : t('Builder.Toolbar.Theme.Dark.Label')
          }
          title={t('Builder.Toolbar.Theme.Tooltip')}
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
            aria-label={t('Builder.Toolbar.Skin.Label')}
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
        {saved === 'saving'
          ? t('Builder.Toolbar.Status.Saving')
          : saved === 'error'
            ? t('Builder.Toolbar.Status.Error')
            : t('Builder.Toolbar.Status.Saved')}
      </span>
      <div className="ab-group-btns">
        <button
          type="button"
          aria-label={t('Builder.Toolbar.NewPage.Label')}
          title={t('Builder.Toolbar.NewPage.Tooltip')}
          onClick={() => {
            if (window.confirm(t('Builder.Toolbar.NewPage.Confirm'))) {
              useBuilder.getState().commit(emptyProject());
              useBuilder.getState().select(null);
            }
          }}
        >
          <FilePlus2 size={16} aria-hidden />
        </button>
        <button
          type="button"
          aria-label={t('Builder.Toolbar.Import.Label')}
          title={t('Builder.Toolbar.Import.Tooltip')}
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
          aria-label={t('Builder.Toolbar.ExportJson.Label')}
          title={t('Builder.Toolbar.ExportJson.Tooltip')}
          onClick={() => downloadJson(project)}
        >
          <Code2 size={16} aria-hidden /> {FORMAT_JSON}
        </button>
        <button
          type="button"
          aria-label={t('Builder.Toolbar.ExportHtml.Label')}
          title={t('Builder.Toolbar.ExportHtml.Tooltip')}
          onClick={() => downloadHtml(project)}
        >
          <FileDown size={16} aria-hidden /> {FORMAT_HTML}
        </button>
        <button
          type="button"
          aria-label={t('Builder.Toolbar.Preview.Label')}
          title={t('Builder.Toolbar.Preview.Tooltip')}
          onClick={() => !openPreview() && onNotice(t('Builder.Notice.PopupBlocked'))}
        >
          <ExternalLink size={16} aria-hidden /> {t('Builder.Toolbar.Preview.Action')}
        </button>
        <button
          type="button"
          aria-label={t('Builder.Toolbar.Shortcuts.Label')}
          title={t('Builder.Toolbar.Shortcuts.Tooltip')}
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
