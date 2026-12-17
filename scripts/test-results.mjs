// Writes dist/design/test-results.json from a Vitest JSON report, for the /tests page.
// Run after the site build (the build empties dist/design): npm run test:report
// Usage: node scripts/test-results.mjs [report.json]   (default tmp/vitest.json)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { toTestResults } from './test-results-lib.mjs';

const reportPath = resolve(process.argv[2] ?? 'tmp/vitest.json');
const outPath = resolve('dist/design/test-results.json');

if (!existsSync(reportPath)) {
  console.error(`No Vitest JSON report at ${reportPath}. Run: npm run test:report`);
  process.exit(1);
}

const report = JSON.parse(readFileSync(reportPath, 'utf8'));
const version = existsSync('dist/design/version.json')
  ? JSON.parse(readFileSync('dist/design/version.json', 'utf8'))
  : {};
const results = toTestResults(report, {
  build: String(version.sha ?? 'local'),
  ran: new Date(report.startTime ?? Date.now()).toISOString(),
  root: resolve('.'),
});

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, `${JSON.stringify(results, null, 2)}\n`);
console.log(
  `test-results: ${results.tests.length} tests (${results.tests.filter((t) => t.status === 'fail').length} failing) -> ${outPath}`,
);
