/**
 * entry-point.mjs: tells whether a script module was run directly (node scripts/x.mjs) or only imported.
 * Why: comparing process.argv[1] with import.meta.url never matches on Windows (backslashes, file:// URL),
 * so the check silently did nothing there and agents only saw its failures on CI.
 */
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function isEntryPoint(metaUrl, argv1 = process.argv[1]) {
  return Boolean(argv1) && metaUrl === pathToFileURL(resolve(argv1)).href;
}
