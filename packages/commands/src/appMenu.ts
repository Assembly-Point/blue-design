/**
 * appMenu.ts: the pure builder for the app-wide right-click menu (field, link, image and page)
 *
 * Context: AppContextMenu opens a menu wherever nothing else claimed the right-click, so a person
 * always gets the commands the browser would have shown, drawn in the app's own menu style. This
 * file decides which rows belong to what was clicked; AppContextMenu.tsx finds that target in
 * the page and domActions.ts runs the commands.
 * What it implements: appMenu() takes an AppMenuHit (what was clicked) and the actions to run, and returns
 * MenuItems grouped under small titles (Edit, Link, Image, Page), like Card Studio's menu.
 * Gotcha: rows that cannot apply stay visible but disabled (Cut in a read-only field), so the
 * menu keeps the same shape. Only the first row of each section after the first draws a divider.
 */
import {
  ArrowLeft,
  ArrowRight,
  ClipboardPaste,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Link as LinkIcon,
  Printer,
  Redo2,
  RotateCw,
  Scissors,
  SquareArrowOutUpRight,
  TextSelect,
  Undo2,
} from 'lucide-react';
import { type Lang, msg } from './i18n';
import type { MenuItem } from './logic';

/** What the pointer was on when the menu was asked for. */
export type AppMenuHit =
  | { kind: 'field'; readOnly: boolean; hasSelection: boolean }
  | { kind: 'link'; href: string; hasSelection: boolean }
  | { kind: 'image'; src: string; name: string; linkHref: string | null; hasSelection: boolean }
  | { kind: 'page'; hasSelection: boolean };

/** The commands a menu row can run. AppContextMenu supplies the browser-backed versions. */
export interface AppMenuActions {
  undo(): void;
  redo(): void;
  cut(): void;
  copy(): void;
  paste(): void;
  selectAll(): void;
  openLink(href: string, newTab: boolean): void;
  copyText(text: string): void;
  openImage(src: string): void;
  saveImage(src: string, name: string): void;
  back(): void;
  forward(): void;
  reload(): void;
  print(): void;
}

type Row = Omit<MenuItem, 'heading' | 'separatorBefore'>;

/** Puts the rows of each section under its title, with a divider between sections. */
function sections(parts: Array<{ heading: string; rows: Row[] }>): MenuItem[] {
  return parts.flatMap(({ heading, rows }, section) =>
    rows.map((row, i) => ({
      ...row,
      ...(i === 0 ? { heading, separatorBefore: section > 0 } : {}),
    })),
  );
}

/** Menu rows for what was clicked: a field gets Edit, a link or image its own section, then Page. */
export function appMenu(hit: AppMenuHit, a: AppMenuActions, lang: Lang): MenuItem[] {
  const t = (key: Parameters<typeof msg>[0]) => msg(key, lang);
  const copy: Row = {
    id: 'copy',
    label: t('Commands.AppMenu.Copy.Label'),
    icon: Copy,
    shortcut: 'Mod+C',
    disabled: !hit.hasSelection,
    run: a.copy,
  };
  const selectAll: Row = {
    id: 'select-all',
    label: t('Commands.AppMenu.SelectAll.Label'),
    icon: TextSelect,
    shortcut: 'Mod+A',
    run: a.selectAll,
  };
  const page: Row[] = [
    { id: 'back', label: t('Commands.AppMenu.Back.Label'), icon: ArrowLeft, run: a.back },
    { id: 'forward', label: t('Commands.AppMenu.Forward.Label'), icon: ArrowRight, run: a.forward },
    {
      id: 'reload',
      label: t('Commands.AppMenu.Reload.Label'),
      icon: RotateCw,
      shortcut: 'Mod+R',
      run: a.reload,
    },
    {
      id: 'print',
      label: t('Commands.AppMenu.Print.Label'),
      icon: Printer,
      shortcut: 'Mod+P',
      run: a.print,
    },
  ];
  const pageSection = {
    heading: t('Commands.AppMenu.Page.Heading'),
    rows: hit.kind === 'page' ? [copy, selectAll, ...page] : page,
  };

  if (hit.kind === 'field') {
    const edit: Row[] = [
      {
        id: 'undo',
        label: t('Commands.AppMenu.Undo.Label'),
        icon: Undo2,
        shortcut: 'Mod+Z',
        disabled: hit.readOnly,
        run: a.undo,
      },
      {
        id: 'redo',
        label: t('Commands.AppMenu.Redo.Label'),
        icon: Redo2,
        shortcut: 'Mod+Shift+Z',
        disabled: hit.readOnly,
        run: a.redo,
      },
      {
        id: 'cut',
        label: t('Commands.AppMenu.Cut.Label'),
        icon: Scissors,
        shortcut: 'Mod+X',
        disabled: hit.readOnly || !hit.hasSelection,
        run: a.cut,
      },
      copy,
      {
        id: 'paste',
        label: t('Commands.AppMenu.Paste.Label'),
        icon: ClipboardPaste,
        shortcut: 'Mod+V',
        disabled: hit.readOnly,
        run: a.paste,
      },
      selectAll,
    ];
    return sections([{ heading: t('Commands.AppMenu.Edit.Heading'), rows: edit }]);
  }

  if (hit.kind === 'link') {
    const link: Row[] = [
      {
        id: 'open-link',
        label: t('Commands.AppMenu.OpenLink.Label'),
        icon: ExternalLink,
        run: () => a.openLink(hit.href, false),
      },
      {
        id: 'open-link-tab',
        label: t('Commands.AppMenu.OpenLinkTab.Label'),
        icon: SquareArrowOutUpRight,
        run: () => a.openLink(hit.href, true),
      },
      {
        id: 'copy-link',
        label: t('Commands.AppMenu.CopyLink.Label'),
        icon: LinkIcon,
        run: () => a.copyText(hit.href),
      },
    ];
    return sections([{ heading: t('Commands.AppMenu.Link.Heading'), rows: link }, pageSection]);
  }

  if (hit.kind === 'image') {
    const image: Row[] = [
      {
        id: 'open-image',
        label: t('Commands.AppMenu.OpenImage.Label'),
        icon: ImageIcon,
        run: () => a.openImage(hit.src),
      },
      {
        id: 'copy-image-address',
        label: t('Commands.AppMenu.CopyImageAddress.Label'),
        icon: LinkIcon,
        run: () => a.copyText(hit.src),
      },
      {
        id: 'save-image',
        label: t('Commands.AppMenu.SaveImage.Label'),
        icon: Download,
        run: () => a.saveImage(hit.src, hit.name),
      },
    ];
    const parts = [{ heading: t('Commands.AppMenu.Image.Heading'), rows: image }];
    if (hit.linkHref) {
      const href = hit.linkHref;
      parts.push({
        heading: t('Commands.AppMenu.Link.Heading'),
        rows: [
          {
            id: 'open-link',
            label: t('Commands.AppMenu.OpenLink.Label'),
            icon: ExternalLink,
            run: () => a.openLink(href, false),
          },
          {
            id: 'copy-link',
            label: t('Commands.AppMenu.CopyLink.Label'),
            icon: LinkIcon,
            run: () => a.copyText(href),
          },
        ],
      });
    }
    return sections([...parts, pageSection]);
  }

  return sections([pageSection]);
}
