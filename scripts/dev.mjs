/**
 * dev.mjs: starts the whole local environment with one command
 * Running the API, the app by hand means two terminals, so this script starts them all together.
 * It launches the Worker on port 8787 and the site dev server (docs and demos), which proxies the API.
 * On exit it kills every child process it started, so no dev server is left running.
 * It is the command behind the local development workflow described in the README.
 */

import { spawn } from 'node:child_process';

const jobs = [
  ['worker', 'npx wrangler dev --port 8787'],
  ['site', 'npx vite apps/site'],
];
const procs = jobs.map(([name, cmd]) => {
  const p = spawn(cmd, { shell: true, stdio: ['ignore', 'pipe', 'pipe'] });
  const tag = (d) => process.stdout.write(`[${name}] ${d}`);
  p.stdout.on('data', tag);
  p.stderr.on('data', tag);
  return p;
});
console.log(
  'site http://localhost:5174/design/ (demos at /design/demo) api http://localhost:8787/design/api/docs',
);
process.on('SIGINT', () => {
  for (const p of procs) p.kill();
  process.exit(0);
});
