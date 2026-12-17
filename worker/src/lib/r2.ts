// Thin wrapper over the optional FILES R2 binding. Keys are validated so callers cannot escape the prefix.
import type { Env } from '../env';

const KEY_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9/_.-]{0,199}$/;

export class R2NotBoundError extends Error {
  constructor() {
    super('R2 binding FILES is not configured');
    this.name = 'R2NotBoundError';
  }
}

export function assertKey(key: string): string {
  if (!KEY_PATTERN.test(key) || key.includes('..')) throw new Error(`Invalid object key: ${key}`);
  return key;
}

function bucket(env: Env): R2Bucket {
  if (!env.FILES) throw new R2NotBoundError();
  return env.FILES;
}

export function putObject(env: Env, key: string, body: ReadableStream | ArrayBuffer | string, contentType: string) {
  return bucket(env).put(assertKey(key), body, { httpMetadata: { contentType } });
}

export function getObject(env: Env, key: string) {
  return bucket(env).get(assertKey(key));
}

export function deleteObject(env: Env, key: string) {
  return bucket(env).delete(assertKey(key));
}

/** True when the FILES binding exists and answers. A missing key is still a healthy answer (null). Never throws. */
export async function r2Ok(env: Env): Promise<boolean> {
  if (!env.FILES) return false;
  return env.FILES
    .head('health')
    .then(() => true)
    .catch(() => false);
}
