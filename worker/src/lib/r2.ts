/**
 * r2.ts: safe access to the optional R2 file bucket
 * R2 is where user uploads live, and this file is the only place that touches it, so the rules are applied in one spot.
 * assertKey checks every object key against a strict pattern, so a caller cannot write outside its folder with a crafted path such as "../".
 * putObject, getObject and deleteObject forward to the bucket, and each one fails fast when the FILES binding is missing.
 * R2NotBoundError is thrown in that case, so the route can answer with a clear message instead of a crash.
 * r2Ok is the probe that says whether the bucket answers.
 */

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

export function putObject(
  env: Env,
  key: string,
  body: ReadableStream | ArrayBuffer | string,
  contentType: string,
) {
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
  return env.FILES.head('health')
    .then(() => true)
    .catch(() => false);
}
