// Start, wait for, and stop a reference app so scouts can actually use it.
//   node scripts/launch-app.mjs <name>        start (or reuse) and wait for the port; prints the URL or the log tail
//   node scripts/launch-app.mjs stop <name>   stop only what this tool started
//   node scripts/launch-app.mjs list
// Apps are read-only references: never save, edit or delete data in them.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const LOGS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'tmp', 'launch');

// cmd runs inside dir. Never use a launcher that kills older instances (autobots run.bat without "keep").
const APPS = {
  phototech: {
    dir: 'vvd-photo-metadata',
    cmd: '.venv\\Scripts\\python.exe scripts\\run_server.py',
    port: 7777,
    url: 'http://127.0.0.1:7777/',
    wait: 240,
  },
  'blue-list': {
    dir: 'blue-list',
    cmd: 'node scripts\\dev-server.js',
    port: 8443,
    url: 'https://localhost:8443/',
    env: { PORT: '8443' },
    wait: 40,
  },
  folding: {
    dir: 'Folding',
    cmd: 'npm run dev',
    port: 5173,
    url: 'http://localhost:5173/',
    wait: 90,
  },
  hexalt: {
    dir: 'Hexalt-1',
    cmd: 'npm run dev',
    port: 3000,
    url: 'http://localhost:3000/',
    wait: 240,
  },
  storage: {
    dir: 'storage',
    cmd: 'powershell -NoProfile -ExecutionPolicy Bypass -File tools\\launch.ps1',
    port: 8731,
    url: 'http://localhost:8731/',
    wait: 180,
  },
  chess: {
    dir: 'Chess',
    cmd: 'npm run dev -- --port 5187 --strictPort',
    port: 5187,
    url: 'http://localhost:5187/',
    wait: 90,
  },
  autobots: {
    dir: 'autobots',
    cmd: 'run.bat keep',
    port: 4790,
    url: 'http://127.0.0.1:4790/',
    wait: 90,
  },
  'assembly-point': {
    dir: 'assembly-point',
    cmd: 'npm run dev',
    port: 5273,
    url: 'http://localhost:5273/',
    wait: 60,
  },
};

const up = (port) =>
  new Promise((res) => {
    const done = (ok) => {
      s.destroy();
      res(ok);
    };
    const s = net.connect({ port, host: '127.0.0.1' }, () => done(true));
    s.on('error', () => res(false));
    s.setTimeout(1500, () => done(false));
  });

const [a, b] = process.argv.slice(2);
fs.mkdirSync(LOGS, { recursive: true });
if (a === 'list' || !a) {
  for (const [n, c] of Object.entries(APPS))
    console.log(`${n}\t${c.port}\t${(await up(c.port)) ? 'UP' : 'down'}`);
  process.exit(0);
}
const name = a === 'stop' ? b : a;
const app = APPS[name];
if (!app) {
  console.log(`unknown app. known: ${Object.keys(APPS).join(', ')}`);
  process.exit(1);
}
const pidFile = path.join(LOGS, `${name}.pid`);
const logFile = path.join(LOGS, `${name}.log`);

if (a === 'stop') {
  if (!fs.existsSync(pidFile)) {
    console.log('not started by this tool: leave it running');
    process.exit(0);
  }
  spawnSync('taskkill', ['/PID', fs.readFileSync(pidFile, 'utf8'), '/T', '/F']);
  fs.unlinkSync(pidFile);
  console.log('stopped');
  process.exit(0);
}
if (await up(app.port)) {
  console.log(`already running (not started by you, do not stop it): ${app.url}`);
  process.exit(0);
}
const out = fs.openSync(logFile, 'w');
const child = spawn('cmd', ['/c', app.cmd], {
  cwd: path.join(GH, app.dir),
  env: { ...process.env, ...app.env, BROWSER: 'none', NO_OPEN: '1' },
  detached: true,
  stdio: ['ignore', out, out],
  windowsHide: true,
});
child.unref();
fs.writeFileSync(pidFile, String(child.pid));
const end = Date.now() + app.wait * 1000;
while (Date.now() < end) {
  if (await up(app.port)) {
    console.log(
      `UP after ${Math.round(app.wait - (end - Date.now()) / 1000)}s: ${app.url}\nstop with: node scripts/launch-app.mjs stop ${name}`,
    );
    process.exit(0);
  }
  await new Promise((r) => setTimeout(r, 1500));
}
const tail = fs.readFileSync(logFile, 'utf8').split(/\r?\n/).slice(-30).join('\n');
console.log(`NOT UP after ${app.wait}s. Log tail (${logFile}):\n${tail}`);
process.exit(2);
