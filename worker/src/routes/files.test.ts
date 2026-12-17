import { beforeEach, describe, expect, it } from 'vitest';
import { app, BASE } from '../app';
import type { SystemEnv } from '../lib/system/env';
import { fakeEnv } from '../lib/system/testing';
import { MAX_UPLOAD_BYTES } from './files';

/** In-memory stand-in for the R2 binding: only the calls the route makes. */
function fakeBucket() {
  const store = new Map<string, { body: ArrayBuffer; type?: string }>();
  const bucket = {
    async put(key: string, body: ArrayBuffer, opts?: { httpMetadata?: { contentType?: string } }) {
      store.set(key, { body, type: opts?.httpMetadata?.contentType });
      return {};
    },
    async get(key: string) {
      const v = store.get(key);
      if (!v) return null;
      return { body: new Blob([v.body]).stream(), httpMetadata: { contentType: v.type } };
    },
    async delete(key: string) {
      store.delete(key);
    },
    async head() {
      return null;
    },
  };
  return { bucket: bucket as unknown as R2Bucket, store };
}

let env: SystemEnv;
const call = (path: string, init: RequestInit = {}) => app.request(`${BASE}${path}`, init, env);

describe('/files without the FILES binding', () => {
  beforeEach(async () => {
    env = await fakeEnv();
  });

  it('answers 503 storage not configured for every verb', async () => {
    for (const method of ['GET', 'PUT', 'DELETE']) {
      const res = await call('/files?key=a.txt', {
        method,
        body: method === 'PUT' ? 'x' : undefined,
      });
      expect(res.status, method).toBe(503);
      expect(await res.json()).toEqual({
        error: 'storage not configured',
        code: 'storage_unavailable',
      });
    }
  });
});

describe('/files with the FILES binding', () => {
  beforeEach(async () => {
    env = await fakeEnv({ FILES: fakeBucket().bucket });
  });

  it('stores an upload and returns it with its content type', async () => {
    const put = await call('/files?key=uploads/hello.txt', {
      method: 'PUT',
      headers: { 'content-type': 'text/plain' },
      body: 'bonjour',
    });
    expect(put.status).toBe(201);
    expect(await put.json()).toEqual({ key: 'uploads/hello.txt', size: 7 });

    const get = await call('/files?key=uploads/hello.txt');
    expect(get.status).toBe(200);
    expect(get.headers.get('content-type')).toBe('text/plain');
    expect(await get.text()).toBe('bonjour');
  });

  it('answers 404 for an unknown key and removes a file on delete', async () => {
    expect((await call('/files?key=missing.bin')).status).toBe(404);
    await call('/files?key=gone.txt', { method: 'PUT', body: 'x' });
    expect((await call('/files?key=gone.txt', { method: 'DELETE' })).status).toBe(204);
    expect((await call('/files?key=gone.txt')).status).toBe(404);
  });

  it('refuses a body over the upload limit before reading it', async () => {
    const res = await call('/files?key=big.bin', {
      method: 'PUT',
      headers: { 'content-length': String(MAX_UPLOAD_BYTES + 1) },
      body: 'small',
    });
    expect(res.status).toBe(413);
  });

  it('rejects keys that try to escape the prefix', async () => {
    const res = await call('/files?key=..%2Fsecret', { method: 'PUT', body: 'x' });
    expect(res.status).toBe(400);
  });
});
