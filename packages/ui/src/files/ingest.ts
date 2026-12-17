import { type Accept, matchesAccept } from './accept';
import { type ConvertRule, convertFile, ruleFor } from './convert';

/** import: read the file in. link: keep a reference, never read it. auto: link big or listed types. */
export type IngestMode = 'import' | 'link' | 'auto';
export type ReadAs = 'file' | 'text' | 'dataUrl' | 'arrayBuffer';
export type RejectReason = 'type' | 'size' | 'count';

export interface IngestOptions {
  accept?: Accept;
  /** Bytes. Larger files are rejected (in link mode too). */
  maxSize?: number;
  /** Default 1 when `multiple` is false, else unlimited. */
  maxFiles?: number;
  multiple?: boolean;
  mode?: IngestMode;
  /** Auto mode: files at or above this size are linked. Default 25 MB. */
  linkAbove?: number;
  /** Auto mode: these types are always linked (e.g. 'video/*' hosted locally). */
  linkAccept?: Accept;
  /** What an imported file becomes. Default: the File itself, nothing is read. */
  readAs?: ReadAs;
  /** Automatic conversion on import. Runs on the device. */
  convert?: readonly ConvertRule[];
  /** Skip converters that call a server. Default true. */
  localOnly?: boolean;
}

export interface IngestedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  status: 'imported' | 'linked' | 'rejected';
  reason?: RejectReason;
  /** The file as stored: converted when a rule applied, else the original. */
  file?: File;
  original?: File;
  converted: boolean;
  /** Set when a rule applied but conversion failed; the original is kept. */
  convertError?: string;
  /** Linked files: object URL for a File, or the dropped URL itself. Call releaseFiles when done. */
  url?: string;
  text?: string;
  dataUrl?: string;
  buffer?: ArrayBuffer;
}

export const DEFAULT_LINK_ABOVE = 25 * 1024 * 1024;

let counter = 0;
const nextId = () => `f${Date.now().toString(36)}${(counter++).toString(36)}`;

function toDataUrl(file: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(r.error);
    r.readAsDataURL(file);
  });
}

export function decideMode(file: { size: number; name: string; type: string }, o: IngestOptions) {
  const mode = o.mode ?? 'import';
  if (mode !== 'auto') return mode;
  const big = file.size >= (o.linkAbove ?? DEFAULT_LINK_ABOVE);
  return big || (o.linkAccept && matchesAccept(file, o.linkAccept)) ? 'link' : 'import';
}

function rejected(f: File, reason: RejectReason): IngestedFile {
  return {
    id: nextId(),
    name: f.name,
    size: f.size,
    type: f.type,
    status: 'rejected',
    reason,
    original: f,
    converted: false,
  };
}

async function ingestOne(f: File, o: IngestOptions): Promise<IngestedFile> {
  const base = { id: nextId(), original: f, converted: false };
  if (decideMode(f, o) === 'link') {
    return {
      ...base,
      name: f.name,
      size: f.size,
      type: f.type,
      status: 'linked',
      file: f,
      url: URL.createObjectURL(f),
    };
  }
  let file = f;
  let converted = false;
  let convertError: string | undefined;
  const rule = ruleFor(f, o.convert);
  if (rule) {
    try {
      file = await convertFile(f, rule, o.localOnly ?? true);
      converted = true;
    } catch (e) {
      convertError = e instanceof Error ? e.message : String(e);
    }
  }
  const out: IngestedFile = {
    ...base,
    name: file.name,
    size: file.size,
    type: file.type,
    status: 'imported',
    file,
    converted,
    convertError,
  };
  const as = o.readAs ?? 'file';
  if (as === 'text') out.text = await file.text();
  else if (as === 'dataUrl') out.dataUrl = await toDataUrl(file);
  else if (as === 'arrayBuffer') out.buffer = await file.arrayBuffer();
  return out;
}

/** Validate, then import or link each file. Rejected files come back with a reason, never throw. */
export async function ingestFiles(
  files: Iterable<File> | ArrayLike<File>,
  o: IngestOptions = {},
): Promise<IngestedFile[]> {
  const list = Array.from(files as ArrayLike<File>);
  const max = o.maxFiles ?? (o.multiple === false ? 1 : Number.POSITIVE_INFINITY);
  let taken = 0;
  const out: IngestedFile[] = [];
  for (const f of list) {
    if (!matchesAccept(f, o.accept)) out.push(rejected(f, 'type'));
    else if (o.maxSize !== undefined && f.size > o.maxSize) out.push(rejected(f, 'size'));
    else if (taken >= max) out.push(rejected(f, 'count'));
    else {
      taken++;
      out.push(await ingestOne(f, o));
    }
  }
  return out;
}

/** Dropped links are always linked as they are: nothing is fetched or copied. */
export function ingestUrls(urls: readonly string[], accept?: Accept): IngestedFile[] {
  return urls
    .filter((u) => {
      const name = decodeURIComponent(u.split(/[?#]/)[0]?.split('/').pop() ?? '');
      return matchesAccept({ name, type: '' }, accept);
    })
    .map((url) => ({
      id: nextId(),
      name: decodeURIComponent(url.split(/[?#]/)[0]?.split('/').pop() || url),
      size: 0,
      type: '',
      status: 'linked' as const,
      url,
      converted: false,
    }));
}

/** Revoke object URLs made for linked files. */
export function releaseFiles(items: readonly IngestedFile[]): void {
  for (const i of items) if (i.status === 'linked' && i.file && i.url) URL.revokeObjectURL(i.url);
}
