// Copies site/ to dist/design and stamps the build version and time.
import { cpSync, rmSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
cpSync('site', 'dist/design', { recursive: true });
let sha = 'dev';
try { sha = execSync('git rev-parse --short HEAD').toString().trim(); } catch {}
const v = { sha, built: new Date().toISOString() };
writeFileSync('dist/design/version.json', JSON.stringify(v));
console.log(`built ${v.sha} at ${v.built}`);
