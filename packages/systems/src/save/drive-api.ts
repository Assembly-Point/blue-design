/**
 * drive-api.ts: the real Google Drive calls behind the Drive save target (fetch, multipart upload, queries)
 *
 * Context: a person can keep a copy of their document in their own Google Drive. The save system talks
 * to Drive through the small DriveApi port (see drive.ts), and this file is the real implementation of
 * that port, using the Google Drive v3 REST API. Tests and the demo never reach this file, they use a fake.
 * What it implements: createGoogleDriveApi(options) returns a DriveApi whose find, create, update and read
 * calls go to googleapis.com with an access token from the app. It only ever uses the drive.file scope,
 * so the app sees just the files it created or that the person opened with it. Uploads build a
 * multipart body (metadata, then content), and file names in queries are escaped properly.
 * Gotcha: any non-2xx answer throws, so the save manager can show an error instead of a silent failure.
 */
import type { DriveApi, DriveFile } from './drive';

const BASE = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';

export interface GoogleDriveApiOptions {
  /** Returns a current OAuth access token with drive.file scope. */
  token: () => string;
  fetcher?: (url: string, init?: RequestInit) => Promise<Response>;
}

/** Escape a value for a Drive v3 `q` query string literal. */
function quote(value: string): string {
  return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

/** Build a multipart/related body: JSON metadata part, then the file content. */
function multipart(metadata: object, body: string): { type: string; body: string } {
  const boundary = `apds${Math.random().toString(36).slice(2)}`;
  const text =
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\nContent-Type: application/json\r\n\r\n` +
    `${body}\r\n--${boundary}--`;
  return { type: `multipart/related; boundary=${boundary}`, body: text };
}

/**
 * Google Drive v3 implementation of the DriveApi port. Uses drive.file only, so the app
 * sees just the files it created. Throws on non-2xx so the save manager can show an error.
 */
export function createGoogleDriveApi(opts: GoogleDriveApiOptions): DriveApi {
  const f = opts.fetcher ?? ((u, i) => fetch(u, i));
  const auth = (): Record<string, string> => ({ authorization: `Bearer ${opts.token()}` });

  async function json<T>(res: Response): Promise<T> {
    if (!res.ok) throw new Error(`Drive request failed: ${res.status}`);
    return (await res.json()) as T;
  }

  return {
    async find(name) {
      const q = `name = ${quote(name)} and trashed = false and appProperties has { key='apds' and value='1' }`;
      const url = `${BASE}/files?spaces=drive&pageSize=1&q=${encodeURIComponent(q)}&fields=files(id,name,modifiedTime,appProperties)`;
      const data = await json<{ files: DriveFile[] }>(await f(url, { headers: auth() }));
      return data.files[0] ?? null;
    },
    async create(name, body, props) {
      const m = multipart(
        { name, mimeType: 'application/json', appProperties: { ...props, apds: '1' } },
        body,
      );
      const url = `${UPLOAD}/files?uploadType=multipart&fields=id,name,modifiedTime,appProperties`;
      return json<DriveFile>(
        await f(url, {
          method: 'POST',
          headers: { ...auth(), 'content-type': m.type },
          body: m.body,
        }),
      );
    },
    async update(id, body, props) {
      const m = multipart({ appProperties: props }, body);
      const url = `${UPLOAD}/files/${encodeURIComponent(id)}?uploadType=multipart&fields=id,name,modifiedTime,appProperties`;
      return json<DriveFile>(
        await f(url, {
          method: 'PATCH',
          headers: { ...auth(), 'content-type': m.type },
          body: m.body,
        }),
      );
    },
    async listFiles() {
      const q = `mimeType = 'application/json' and trashed = false and appProperties has { key='apds' and value='1' }`;
      const url = `${BASE}/files?spaces=drive&pageSize=20&orderBy=modifiedTime desc&q=${encodeURIComponent(q)}&fields=files(id,name,modifiedTime)`;
      const data = await json<{ files: DriveFile[] }>(await f(url, { headers: auth() }));
      return data.files;
    },
    async read(id) {
      const res = await f(`${BASE}/files/${encodeURIComponent(id)}?alt=media`, { headers: auth() });
      if (!res.ok) throw new Error(`Drive request failed: ${res.status}`);
      return res.text();
    },
  };
}
