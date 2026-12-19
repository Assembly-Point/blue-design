/**
 * file-access.ts: Open, Save and Save as for documents on the person's disk.
 *
 * Context: Chess saves with a download and opens with a hidden file input, so every Save makes a new
 * copy in Downloads. Chromium browsers (Chrome, Edge, Opera) have the File System Access API: the app
 * keeps a handle to the file it opened, and Save writes back to that same file, like a desktop app.
 * What it implements: openDocument() and saveDocument() use the API when it exists, and fall back to
 * the input and the download everywhere else (Safari, Firefox, phones). Both return the file name and
 * a handle (or null) for the next Save.
 * Gotcha: the pickers must run inside a click or key handler (a user gesture), or the browser refuses.
 * A person closing the picker is not an error: both functions then resolve to null.
 */

/** The subset of FileSystemFileHandle used here; typed locally because lib.dom lacks the pickers. */
export interface DocFileHandle {
  name: string;
  getFile(): Promise<File>;
  createWritable(): Promise<{ write(data: Blob | string): Promise<void>; close(): Promise<void> }>;
}

interface PickerType {
  description: string;
  accept: Record<string, string[]>;
}

interface PickerWindow {
  showOpenFilePicker?: (options: {
    types: PickerType[];
    multiple?: boolean;
    id?: string;
  }) => Promise<DocFileHandle[]>;
  showSaveFilePicker?: (options: {
    types: PickerType[];
    suggestedName: string;
    id?: string;
  }) => Promise<DocFileHandle>;
}

export interface FileKind {
  /** Shown in the OS picker's type list, for example "Chess Experience workflow". */
  description: string;
  /** Extension with the dot, for example ".ce.json". */
  extension: string;
}

export interface OpenedDocument {
  name: string;
  text: string;
  handle: DocFileHandle | null;
}

const pickerWindow = () => (typeof window === 'undefined' ? {} : window) as PickerWindow;

/** Whether this browser can write back into the file it opened (Save without a new download). */
export function canSaveInPlace(): boolean {
  return typeof pickerWindow().showSaveFilePicker === 'function';
}

function pickerTypes(kind: FileKind): PickerType[] {
  return [
    { description: kind.description, accept: { 'application/json': [kind.extension, '.json'] } },
  ];
}

/** The picker reports a closed dialog as an AbortError; that is a choice, not a failure. */
const isAbort = (error: unknown) => error instanceof DOMException && error.name === 'AbortError';

/** Asks for a file and reads it as text. Resolves to null when the person closes the picker. */
export async function openDocument(kind: FileKind): Promise<OpenedDocument | null> {
  const picker = pickerWindow().showOpenFilePicker;
  if (picker) {
    try {
      // `id` makes the picker reopen in the folder used last time for this kind of file.
      const [handle] = await picker({
        types: pickerTypes(kind),
        id: kind.extension.replace(/\W/g, ''),
      });
      if (!handle) return null;
      const file = await handle.getFile();
      return { name: file.name, text: await file.text(), handle };
    } catch (error) {
      if (isAbort(error)) return null;
      throw error;
    }
  }
  return openWithInput(kind);
}

/** The fallback: a hidden <input type=file>. "cancel" fires in current browsers when nothing is picked. */
function openWithInput(kind: FileKind): Promise<OpenedDocument | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = `${kind.extension},.json,application/json`;
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      file.text().then((text) => resolve({ name: file.name, text, handle: null }), reject);
    });
    input.addEventListener('cancel', () => resolve(null));
    input.click();
  });
}

export interface SaveRequest {
  kind: FileKind;
  text: string;
  /** The name proposed in the picker or used for the download. */
  suggestedName: string;
  /** The handle from the last Open or Save. Given: Save writes into it without asking. */
  handle?: DocFileHandle | null;
  /** Ask where to save even when a handle exists (Save as). */
  saveAs?: boolean;
}

export interface SavedDocument {
  name: string;
  handle: DocFileHandle | null;
  /** download: the browser saved a copy in its downloads folder (no picker in this browser). */
  method: 'in-place' | 'picker' | 'download';
}

/** Saves the text. Resolves to null when the person closes the picker. */
export async function saveDocument(request: SaveRequest): Promise<SavedDocument | null> {
  const blob = new Blob([request.text], { type: 'application/json' });
  if (request.handle && !request.saveAs) {
    await writeHandle(request.handle, blob);
    return { name: request.handle.name, handle: request.handle, method: 'in-place' };
  }
  const picker = pickerWindow().showSaveFilePicker;
  if (picker) {
    try {
      const handle = await picker({
        types: pickerTypes(request.kind),
        suggestedName: request.suggestedName,
        id: request.kind.extension.replace(/\W/g, ''),
      });
      await writeHandle(handle, blob);
      return { name: handle.name, handle, method: 'picker' };
    } catch (error) {
      if (isAbort(error)) return null;
      throw error;
    }
  }
  downloadBlob(blob, request.suggestedName);
  return { name: request.suggestedName, handle: null, method: 'download' };
}

async function writeHandle(handle: DocFileHandle, blob: Blob): Promise<void> {
  // createWritable writes to a temporary file and swaps it in on close, so a crash mid-write
  // leaves the old file intact.
  const writable = await handle.createWritable();
  await writable.write(blob);
  await writable.close();
}

/** Saves a blob through a temporary link. The URL is revoked a moment later, after the click is handled. */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement('a'), { href: url, download: fileName });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
