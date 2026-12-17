import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
import type { Env } from '../env';
import { assertKey, deleteObject, getObject, putObject } from '../lib/r2';
import { json } from './common';

/** Largest upload accepted by the API, in bytes. Bigger bodies get 413 before any storage call. */
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const KeySchema = z
  .string()
  .regex(/^[a-zA-Z0-9][a-zA-Z0-9/_.-]{0,199}$/)
  .refine((k) => !k.includes('..'), 'No ".." in a key');

const KeyQuery = z.object({ key: KeySchema });
const ErrorSchema = z.object({ error: z.string(), code: z.string().optional() });
const NotConfigured = {
  error: 'storage not configured',
  code: 'storage_unavailable',
} as const;

/** File storage on the optional FILES R2 binding. Keys travel in ?key= so they never touch the path. */
export const files = new OpenAPIHono<{ Bindings: Env }>();

files.openapi(
  createRoute({
    method: 'get',
    path: '/',
    tags: ['Files'],
    summary: 'Download a stored file by key',
    request: { query: KeyQuery },
    responses: {
      200: { description: 'The file bytes' },
      404: { description: 'No file under that key', ...json(ErrorSchema) },
      503: { description: 'FILES storage is not bound', ...json(ErrorSchema) },
    },
  }),
  async (c) => {
    if (!c.env.FILES) return c.json(NotConfigured, 503);
    const { key } = c.req.valid('query');
    const obj = await getObject(c.env, key);
    if (!obj) return c.json({ error: 'Not found' }, 404);
    const type = obj.httpMetadata?.contentType ?? 'application/octet-stream';
    return new Response(obj.body, {
      headers: { 'content-type': type, 'cache-control': 'private, max-age=0' },
    });
  },
);

files.openapi(
  createRoute({
    method: 'put',
    path: '/',
    tags: ['Files'],
    summary: 'Upload the request body as a file under a key (raw bytes, Content-Type kept)',
    request: { query: KeyQuery },
    responses: {
      201: { description: 'Stored', ...json(z.object({ key: z.string(), size: z.number() })) },
      413: { description: 'Body above the upload limit', ...json(ErrorSchema) },
      503: { description: 'FILES storage is not bound', ...json(ErrorSchema) },
    },
  }),
  async (c) => {
    if (!c.env.FILES) return c.json(NotConfigured, 503);
    const { key } = c.req.valid('query');
    const declared = Number(c.req.header('content-length') ?? 0);
    if (declared > MAX_UPLOAD_BYTES) return c.json({ error: 'File too large' }, 413);
    const body = await c.req.arrayBuffer();
    if (body.byteLength > MAX_UPLOAD_BYTES) return c.json({ error: 'File too large' }, 413);
    const type = c.req.header('content-type') ?? 'application/octet-stream';
    await putObject(c.env, key, body, type);
    return c.json({ key, size: body.byteLength }, 201);
  },
);

files.openapi(
  createRoute({
    method: 'delete',
    path: '/',
    tags: ['Files'],
    summary: 'Delete a stored file by key',
    request: { query: KeyQuery },
    responses: {
      204: { description: 'Deleted (or already absent)' },
      503: { description: 'FILES storage is not bound', ...json(ErrorSchema) },
    },
  }),
  async (c) => {
    if (!c.env.FILES) return c.json(NotConfigured, 503);
    const { key } = c.req.valid('query');
    await deleteObject(c.env, assertKey(key));
    return c.body(null, 204);
  },
);
