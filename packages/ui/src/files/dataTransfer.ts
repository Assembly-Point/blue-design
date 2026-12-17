export interface Dropped {
  files: File[];
  /** Dropped links (text/uri-list), never fetched. */
  urls: string[];
}

type Entry = FileSystemEntry;

function readFile(e: FileSystemFileEntry): Promise<File> {
  return new Promise((res, rej) => e.file(res, rej));
}

async function readDir(e: FileSystemDirectoryEntry): Promise<Entry[]> {
  const reader = e.createReader();
  const all: Entry[] = [];
  // readEntries returns batches until it returns an empty one.
  for (;;) {
    const batch = await new Promise<Entry[]>((res, rej) => reader.readEntries(res, rej));
    if (batch.length === 0) return all;
    all.push(...batch);
  }
}

async function walk(e: Entry, out: File[]): Promise<void> {
  if (e.isFile) out.push(await readFile(e as FileSystemFileEntry));
  else if (e.isDirectory)
    for (const child of await readDir(e as FileSystemDirectoryEntry)) await walk(child, out);
}

/** Files (folders are walked) and links from a drop or paste. Entries are grabbed before any await. */
export async function readDataTransfer(dt: DataTransfer): Promise<Dropped> {
  const entries: Entry[] = [];
  const direct: File[] = [];
  for (const item of Array.from(dt.items ?? [])) {
    if (item.kind !== 'file') continue;
    const entry = item.webkitGetAsEntry?.();
    if (entry) entries.push(entry);
    else {
      const f = item.getAsFile();
      if (f) direct.push(f);
    }
  }
  if (entries.length === 0 && direct.length === 0) direct.push(...Array.from(dt.files ?? []));
  const uriList = dt.getData?.('text/uri-list') ?? '';
  const files = [...direct];
  for (const e of entries) await walk(e, files);
  const urls = uriList
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
  return { files, urls };
}

/** True when a drag carries files or links (the only thing readable during dragover). */
export function dragHasFiles(dt: DataTransfer | null): boolean {
  const types = Array.from(dt?.types ?? []);
  return types.includes('Files') || types.includes('text/uri-list');
}

/** MIME types of dragged files, when the browser exposes them during the drag. */
export function dragTypes(dt: DataTransfer | null): string[] {
  return Array.from(dt?.items ?? [])
    .filter((i) => i.kind === 'file')
    .map((i) => i.type);
}
