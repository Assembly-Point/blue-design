// Starts the Worker (API on :8787) and both Vite dev servers (site :5174, demo :5175, proxying the API).
import { spawn } from 'node:child_process';

const jobs = [
  ['worker', 'npx wrangler dev --port 8787'],
  ['site', 'npx vite apps/site'],
  ['demo', 'npx vite apps/demo'],
  ['vetos', 'npx vite apps/vetos'],
];
const procs = jobs.map(([name, cmd]) => {
  const p = spawn(cmd, { shell: true, stdio: ['ignore', 'pipe', 'pipe'] });
  const tag = (d) => process.stdout.write(`[${name}] ${d}`);
  p.stdout.on('data', tag);
  p.stderr.on('data', tag);
  return p;
});
console.log(
  'site http://localhost:5174/design/  demo http://localhost:5175/design/demo/  vetos http://localhost:5176/design/vetos/  api http://localhost:8787/design/api/docs',
);
process.on('SIGINT', () => {
  for (const p of procs) p.kill();
  process.exit(0);
});
