/**
 * Toolbar.tsx: the top bar of the builder with the project-level actions.
 *
 * Where it lives: apps/builder/src, across the top of App.tsx.
 * Problem: the page-wide choices (undo, redo, device width, theme, skin, the project name) and the
 * import and export actions must always be one click away, but a phone cannot fit them in one row.
 * What it does: undo and redo (store.ts history), the device switch (mobile, tablet, desktop
 * widths from model.ts), theme and skin pickers (tokens.ts), export as HTML or JSON, import of a
 * JSON file, a live preview (preview.ts), and the help dialog. On a narrow screen only undo, redo,
 * theme and the save state stay in the bar; everything else sits in one More menu, so the bar never
 * scrolls sideways.
 * Gotcha: import replaces the whole project through parseProject, so an invalid file is rejected
 * before it can overwrite the page. Each button shows its keyboard shortcut in its tooltip.
 */
import { EconomyButton } from '@blue-design/adaptive';
import { BuildCi } from '@blue-design/shell';
import {
  Check,
  CloudOff,
  Code2,
  Ellipsis,
  ExternalLink,
  FileDown,
  FilePlus2,
  FileUp,
  Keyboard,
  Loader2,
  type LucideIcon,
  Monitor,
  Moon,
  Palette as PaletteIcon,
  Redo2,
  Smartphone,
  Sun,
  Tablet,
  Undo2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { type MsgKey, useT } from './catalog';
import { downloadHtml, downloadJson, importJson } from './export';
import type { Device } from './model';
import { openPreview } from './preview';
import { useBuilder } from './store';
import { SKINS, type Skin, useSkinLabel } from './tokens';
import { COMPACT_QUERY, useMedia } from './useMedia';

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
  onNewPage: () => void;
}

interface Action {
  id: string;
  Icon: LucideIcon;
  label: string;
  tooltip: string;
  /** Text next to the icon in the wide bar. */
  text?: string;
  run: () => void;
}

export function Toolbar({ onHelp, onNotice, onNewPage }: Props) {
  const { project, device, setDevice, undo, redo, past, future, meta, saved, load } = useBuilder();
  const file = useRef<HTMLInputElement>(null);
  const t = useT();
  const skinLabel = useSkinLabel();
  const compact = useMedia(COMPACT_QUERY);
  const [more, setMore] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  // The More menu closes on Escape and on a press anywhere outside it.
  useEffect(() => {
    if (!more) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setMore(false);
    const press = (e: PointerEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMore(false);
    };
    window.addEventListener('keydown', key);
    window.addEventListener('pointerdown', press);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('pointerdown', press);
    };
  }, [more]);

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
  const savedText =
    saved === 'saving'
      ? t('Builder.Toolbar.Status.Saving')
      : saved === 'error'
        ? t('Builder.Toolbar.Status.Error')
        : t('Builder.Toolbar.Status.Saved');

  const actions: Action[] = [
    {
      id: 'new',
      Icon: FilePlus2,
      label: t('Builder.Toolbar.NewPage.Label'),
      tooltip: t('Builder.Toolbar.NewPage.Tooltip'),
      run: onNewPage,
    },
    {
      id: 'import',
      Icon: FileUp,
      label: t('Builder.Toolbar.Import.Label'),
      tooltip: t('Builder.Toolbar.Import.Tooltip'),
      run: () => file.current?.click(),
    },
    {
      id: 'json',
      Icon: Code2,
      label: t('Builder.Toolbar.ExportJson.Label'),
      tooltip: t('Builder.Toolbar.ExportJson.Tooltip'),
      text: FORMAT_JSON,
      run: () => downloadJson(project),
    },
    {
      id: 'html',
      Icon: FileDown,
      label: t('Builder.Toolbar.ExportHtml.Label'),
      tooltip: t('Builder.Toolbar.ExportHtml.Tooltip'),
      text: FORMAT_HTML,
      run: () => downloadHtml(project),
    },
    {
      id: 'preview',
      Icon: ExternalLink,
      label: t('Builder.Toolbar.Preview.Label'),
      tooltip: t('Builder.Toolbar.Preview.Tooltip'),
      text: t('Builder.Toolbar.Preview.Action'),
      run: () => !openPreview() && onNotice(t('Builder.Notice.PopupBlocked')),
    },
    {
      id: 'keys',
      Icon: Keyboard,
      label: t('Builder.Toolbar.Shortcuts.Label'),
      tooltip: t('Builder.Toolbar.Shortcuts.Tooltip'),
      run: onHelp,
    },
  ];

  const deviceButtons = (Object.keys(DEVICE_ICON) as Device[]).map((d) => {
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
  });

  const skinSelect = (
    <label className="ab-select">
      <PaletteIcon size={14} aria-hidden />
      <select
        aria-label={t('Builder.Toolbar.Skin.Label')}
        value={project.skin}
        onChange={(e) => meta({ skin: e.target.value as Skin })}
      >
        {SKINS.map((s) => (
          <option key={s} value={s}>
            {skinLabel(s)}
          </option>
        ))}
      </select>
    </label>
  );

  const themeButton = (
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
      {project.theme === 'dark' ? <Moon size={16} aria-hidden /> : <Sun size={16} aria-hidden />}
    </button>
  );

  return (
    <header
      className="ab-toolbar"
      data-compact={compact ? '' : undefined}
      role="toolbar"
      aria-label={t('Builder.Toolbar.Label')}
    >
      <a className="ab-brand" href="/design/" title={t('Builder.Toolbar.Back.Title')}>
        <PaletteIcon size={16} aria-hidden /> {BRAND}
      </a>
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
      {!compact && (
        <div className="ab-group-btns" role="group" aria-label={t('Builder.Toolbar.Frame.Label')}>
          {deviceButtons}
        </div>
      )}
      <div className="ab-group-btns">
        {themeButton}
        {!compact && skinSelect}
      </div>
      <span className="ab-spacer" />
      <span className="ab-saved" role="status" data-state={saved} title={savedText}>
        <SavedIcon size={14} aria-hidden className={saved === 'saving' ? 'spin' : undefined} />
        {!compact && savedText}
      </span>
      <input
        ref={file}
        type="file"
        accept="application/json,.json"
        hidden
        data-testid="import-file"
        onChange={(e) => onImport(e.target.files?.[0])}
      />
      {compact ? (
        <div className="ab-more-wrap" ref={moreRef}>
          <button
            type="button"
            aria-label={t('Builder.Toolbar.More.Label')}
            title={t('Builder.Toolbar.More.Label')}
            aria-haspopup="menu"
            aria-expanded={more}
            onClick={() => setMore((m) => !m)}
          >
            <Ellipsis size={16} aria-hidden />
          </button>
          {more && (
            <div className="ab-more" role="menu">
              <div
                className="ab-group-btns"
                role="group"
                aria-label={t('Builder.Toolbar.Frame.Label')}
              >
                {deviceButtons}
              </div>
              {skinSelect}
              {actions.map((a) => (
                <button
                  type="button"
                  key={a.id}
                  role="menuitem"
                  onClick={() => {
                    setMore(false);
                    a.run();
                  }}
                >
                  <a.Icon size={16} aria-hidden /> {a.label}
                </button>
              ))}
              <div className="ab-group-btns">
                <BuildCi />
                <EconomyButton />
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="ab-group-btns">
          {actions.map((a) => (
            <button type="button" key={a.id} aria-label={a.label} title={a.tooltip} onClick={a.run}>
              <a.Icon size={16} aria-hidden /> {a.text}
            </button>
          ))}
          <BuildCi />
          <EconomyButton />
        </div>
      )}
    </header>
  );
}
