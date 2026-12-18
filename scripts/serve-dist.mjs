// Static server for a built APDS dist: node scripts/serve-dist.mjs <dist dir> <port>
// Serves files, directory index.html, and falls back to /design/index.html (SPA) for unknown paths.
// Replaces `npx serve dist`, which lists directories and fails under background exec.

import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';

const [dir = 'dist', port = '5400'] = process.argv.slice(2);
const root = path.resolve(dir);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
};

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  const abs = path.join(root, clean);
  if (!abs.startsWith(root)) return null;
  if (existsSync(abs) && statSync(abs).isFile()) return abs;
  const idx = path.join(abs, 'index.html');
  if (existsSync(idx)) return idx;
  return null;
}

createServer((req, res) => {
  let file = resolveFile(req.url ?? '/');
  let status = 200;
  if (!file && (req.url ?? '').startsWith('/design/api')) {
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end('{"error":"no api on static serve"}');
    return;
  }
  if (!file) {
    file = resolveFile('/design/index.html') ?? resolveFile('/index.html');
    status = file ? 200 : 404;
  }
  if (!file) {
    res.writeHead(404);
    res.end('not found');
    return;
  }
  res.writeHead(status, {
    'content-type': types[path.extname(file)] ?? 'application/octet-stream',
    'cache-control': 'no-store',
  });
  res.end(readFileSync(file));
}).listen(Number(port), () => console.log(`serving ${root} on http://localhost:${port}/design/`));
