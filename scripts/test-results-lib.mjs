// Turns a Vitest JSON report into the shape /tests reads (test-results.json). Pure: no file access.
// Order: failing first, then the slowest tests, so the problems are the first thing a visitor sees.

const STATUS = { passed: 'pass', failed: 'fail' };

/** Maps one Vitest status to pass, fail or skip. */
export function toStatus(status) {
  return STATUS[status] ?? 'skip';
}

const RANK = { fail: 0, skip: 1, pass: 2 };

/** Sort: fail, then skip, then pass; inside a group the slowest first. */
export function sortTests(tests) {
  return [...tests].sort((a, b) => RANK[a.status] - RANK[b.status] || b.ms - a.ms);
}

/** The failure text, capped at 2000 characters to keep the page light. */
function firstError(messages) {
  const text = (messages ?? []).filter(Boolean).join('\n').trim();
  return text ? text.slice(0, 2000) : undefined;
}

/**
 * @param {object} report Vitest JSON reporter output (testResults[].assertionResults[]).
 * @param {{ build: string, ran: string, root?: string }} meta build id and run time (ISO).
 * @returns {{ build: string, ran: string, tests: Array<{file: string, name: string, status: string, ms: number, error?: string}> }}
 */
export function toTestResults(report, { build, ran, root = '' }) {
  const tests = [];
  for (const file of report.testResults ?? []) {
    const rel = relative(root, file.name ?? '');
    for (const t of file.assertionResults ?? []) {
      const status = toStatus(t.status);
      const entry = {
        file: rel,
        name: t.fullName || t.title,
        status,
        ms: Math.round(t.duration ?? 0),
      };
      const error = status === 'fail' ? firstError(t.failureMessages) : undefined;
      if (error) entry.error = error;
      tests.push(entry);
    }
  }
  return { build, ran, tests: sortTests(tests) };
}

/** Repo-relative path with forward slashes; keeps the absolute path out of the public file. */
export function relative(root, file) {
  const norm = (p) => p.replace(/\\/g, '/').replace(/\/+$/, '');
  const r = norm(root);
  const f = norm(file);
  if (r && f.startsWith(`${r}/`)) return f.slice(r.length + 1);
  return f;
}
