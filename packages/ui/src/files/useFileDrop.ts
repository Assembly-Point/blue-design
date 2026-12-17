import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { acceptAttr, matchesAccept } from './accept';
import { dragHasFiles, dragTypes, readDataTransfer } from './dataTransfer';
import { type IngestedFile, type IngestOptions, ingestFiles, ingestUrls } from './ingest';

export interface UseFileDropOptions extends IngestOptions {
  /** 'page' listens on the whole document; a ref limits it to one area. Default 'page'. */
  target?: 'page' | RefObject<HTMLElement | null>;
  onFiles: (items: IngestedFile[]) => void;
  onError?: (error: unknown) => void;
  disabled?: boolean;
  /** Also take files pasted with Ctrl+V. */
  paste?: boolean;
  /** The picker selects folders. */
  directory?: boolean;
}

export interface FileDropState {
  /** A drag with files is over the target. */
  dragging: boolean;
  /** While dragging: the browser exposes types and none of them is accepted. */
  invalid: boolean;
  /** Reading or converting. */
  busy: boolean;
  /** Open the system file picker. Call from a click or key handler. */
  open: () => void;
}

/** Drag and drop, paste and picker in one hook; everything funnels through ingestFiles. */
export function useFileDrop(options: UseFileDropOptions): FileDropState {
  const [dragging, setDragging] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [busy, setBusy] = useState(false);
  const opts = useRef(options);
  opts.current = options;

  const handle = useCallback(async (files: File[], urls: string[] = []) => {
    const o = opts.current;
    setBusy(true);
    try {
      const items = [...(await ingestFiles(files, o)), ...ingestUrls(urls, o.accept)];
      if (items.length) o.onFiles(items);
    } catch (e) {
      o.onError?.(e);
    } finally {
      setBusy(false);
    }
  }, []);

  const { target = 'page', disabled } = options;
  useEffect(() => {
    if (disabled) return;
    const el: HTMLElement | Document | null = target === 'page' ? document : target.current;
    if (!el) return;
    let depth = 0;
    const reset = () => {
      depth = 0;
      setDragging(false);
      setInvalid(false);
    };
    const on = (type: string, fn: (e: Event) => void) => el.addEventListener(type, fn);
    const off = (type: string, fn: (e: Event) => void) => el.removeEventListener(type, fn);
    const enter = (e: Event) => {
      const dt = (e as DragEvent).dataTransfer;
      if (!dragHasFiles(dt)) return;
      e.preventDefault();
      depth++;
      const types = dragTypes(dt).filter(Boolean);
      const accept = opts.current.accept;
      setInvalid(
        types.length > 0 && !types.some((type) => matchesAccept({ name: '', type }, accept)),
      );
      setDragging(true);
    };
    const over = (e: Event) => {
      if (!dragHasFiles((e as DragEvent).dataTransfer)) return;
      e.preventDefault();
    };
    const leave = () => {
      depth = Math.max(0, depth - 1);
      if (depth === 0) reset();
    };
    const drop = (e: Event) => {
      const dt = (e as DragEvent).dataTransfer;
      if (!dt || !dragHasFiles(dt)) return;
      e.preventDefault();
      reset();
      // Entries must be read in this tick; readDataTransfer grabs them before its first await.
      void readDataTransfer(dt).then(({ files, urls }) => handle(files, urls));
    };
    const paste = (e: Event) => {
      const files = Array.from((e as ClipboardEvent).clipboardData?.files ?? []);
      if (files.length === 0) return;
      e.preventDefault();
      void handle(files);
    };
    on('dragenter', enter);
    on('dragover', over);
    on('dragleave', leave);
    on('drop', drop);
    if (options.paste) on('paste', paste);
    return () => {
      off('dragenter', enter);
      off('dragover', over);
      off('dragleave', leave);
      off('drop', drop);
      off('paste', paste);
      reset();
    };
  }, [target, disabled, options.paste, handle]);

  const open = useCallback(() => {
    const o = opts.current;
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = o.multiple !== false;
    const accept = acceptAttr(o.accept);
    if (accept) input.accept = accept;
    if (o.directory) input.setAttribute('webkitdirectory', '');
    input.onchange = () => {
      void handle(Array.from(input.files ?? []));
    };
    input.click();
  }, [handle]);

  return { dragging, invalid, busy, open };
}
