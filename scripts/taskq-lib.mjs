// File-based task queue for the parity loop: docs/pending -> docs/working -> docs/completed.
// A task is one markdown file with `key: value` front matter. Moving the file between folders is
// the state change (rename is atomic, so two agents can never claim the same task).
import fs from 'node:fs';
import path from 'node:path';

export const STATES = ['pending', 'working', 'completed'];
export const STALE_MIN = 10; // no heartbeat for this long = agent is stuck, task is reaped
export const MAX_ATTEMPTS = 3;

export function parse(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: m[2] };
}

export function serialize(meta, body) {
  const head = Object.entries(meta)
    .map(([k, v]) => `${k}: ${v ?? ''}`)
    .join('\n');
  return `---\n${head}\n---\n${body}`;
}

export const minutesSince = (iso, now = Date.now()) => (now - Date.parse(iso)) / 60000;

export class Queue {
  constructor(root) {
    this.root = root;
    for (const s of STATES) fs.mkdirSync(path.join(root, s), { recursive: true });
  }
  file(state, id) {
    return path.join(this.root, state, `${id}.md`);
  }
  read(state, id) {
    return parse(fs.readFileSync(this.file(state, id), 'utf8'));
  }
  write(state, id, meta, body) {
    fs.writeFileSync(this.file(state, id), serialize(meta, body));
  }
  ids(state) {
    return fs
      .readdirSync(path.join(this.root, state))
      .filter((f) => f.endsWith('.md'))
      .map((f) => f.slice(0, -3));
  }
  find(id) {
    for (const s of STATES) if (fs.existsSync(this.file(s, id))) return s;
    return null;
  }
  move(id, from, to) {
    fs.renameSync(this.file(from, id), this.file(to, id)); // throws if someone else moved it first
  }

  create({ kind, title, app = '', priority = 2, budget = 30, body = '', now = new Date() }) {
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);
    const id = `${now.toISOString().slice(0, 10)}-${kind}-${slug}`;
    if (this.find(id)) throw new Error(`task exists: ${id}`);
    const meta = {
      id,
      kind,
      app,
      title,
      priority,
      budget_min: budget,
      attempts: 0,
      status: 'pending',
      agent: '',
      created: now.toISOString(),
      claimed: '',
      heartbeat: '',
      deadline: '',
      pr: '',
    };
    this.write('pending', id, meta, `\n${body.trim()}\n\n## Log\n\n## Retro\n`);
    return id;
  }

  /** Highest priority (1 = most urgent), oldest first. */
  claim(kind, agent, now = new Date(), app = '', idPart = '') {
    // One task at a time per agent name: finish (done/fail) before claiming the next.
    const busy = this.ids('working').find((id) => this.read('working', id).meta.agent === agent);
    if (busy) return { busy };
    const candidates = this.ids('pending')
      .map((id) => ({ id, ...this.read('pending', id) }))
      .filter((t) => (kind === 'any' || t.meta.kind === kind) && t.meta.blocked !== 'true')
      .filter((t) => !app || t.meta.app === app)
      .filter((t) => !idPart || t.id.includes(idPart))
      .sort(
        (a, b) => a.meta.priority - b.meta.priority || a.meta.created.localeCompare(b.meta.created),
      );
    for (const t of candidates) {
      try {
        this.move(t.id, 'pending', 'working');
      } catch {
        continue; // lost the race, try the next one
      }
      const meta = {
        ...t.meta,
        status: 'working',
        agent,
        claimed: now.toISOString(),
        heartbeat: now.toISOString(),
        deadline: new Date(now.getTime() + Number(t.meta.budget_min || 30) * 60000).toISOString(),
      };
      this.write('working', t.id, meta, t.body);
      return { id: t.id, meta, body: t.body };
    }
    return null;
  }

  /** `extendMin` pushes the deadline out to at least now + extendMin (a shipper waiting for a slow CI queue). */
  beat(id, note = '', now = new Date(), extendMin = 0) {
    const { meta, body } = this.read('working', id);
    meta.heartbeat = now.toISOString();
    if (extendMin > 0) {
      const wanted = now.getTime() + extendMin * 60000;
      if (!(Date.parse(meta.deadline) >= wanted)) meta.deadline = new Date(wanted).toISOString();
    }
    const line = note ? `- ${now.toISOString().slice(11, 16)} ${note}\n` : '';
    const next = line ? body.replace(/## Log\r?\n\r?\n?/, (m) => m + line) : body;
    this.write('working', id, meta, next);
    const left = Math.round((Date.parse(meta.deadline) - now.getTime()) / 60000);
    return { minutesLeft: left, overdue: left < 0 };
  }

  finish(id, { retro = '', pr = '', status = 'completed', now = new Date() }) {
    const { meta, body } = this.read('working', id);
    meta.status = status;
    meta.completed = now.toISOString();
    if (pr) meta.pr = pr;
    this.write(
      'working',
      id,
      meta,
      body.replace(/## Retro\s*$/, () => `## Retro\n\n${retro.trim()}\n`),
    );
    this.move(id, 'working', 'completed');
  }

  /** Give the task back (failed or stuck). Third failure retires it. */
  release(id, reason, now = new Date()) {
    const { meta, body } = this.read('working', id);
    meta.attempts = Number(meta.attempts || 0) + 1;
    meta.agent = '';
    meta.claimed = '';
    meta.heartbeat = '';
    meta.deadline = '';
    const log = `- ${now.toISOString().slice(11, 16)} released (attempt ${meta.attempts}): ${reason}\n`;
    const next = body.replace(/## Log\r?\n\r?\n?/, (m) => m + log);
    const dead = meta.attempts >= MAX_ATTEMPTS;
    meta.status = dead ? 'failed' : 'pending';
    this.write('working', id, meta, next);
    this.move(id, 'working', dead ? 'completed' : 'pending');
    return dead ? 'failed' : 'pending';
  }

  /** Deadman switch: release every working task with a stale heartbeat or a blown deadline. */
  reap(now = new Date()) {
    const out = [];
    for (const id of this.ids('working')) {
      const { meta } = this.read('working', id);
      const stale = minutesSince(meta.heartbeat, now.getTime()) > STALE_MIN;
      const late = Date.parse(meta.deadline) + 5 * 60000 < now.getTime(); // 5 min grace past deadline
      if (stale || late) {
        const result = this.release(
          id,
          stale ? `no heartbeat for ${STALE_MIN} min` : 'deadline passed',
          now,
        );
        out.push({ id, agent: meta.agent, result });
      }
    }
    return out;
  }

  status(now = new Date()) {
    const counts = Object.fromEntries(STATES.map((s) => [s, this.ids(s).length]));
    const working = this.ids('working').map((id) => {
      const { meta } = this.read('working', id);
      return {
        id,
        agent: meta.agent,
        beatAgeMin: Math.round(minutesSince(meta.heartbeat, now.getTime())),
        leftMin: Math.round((Date.parse(meta.deadline) - now.getTime()) / 60000),
      };
    });
    return { counts, working };
  }
}
