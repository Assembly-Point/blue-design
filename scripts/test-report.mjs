// Runs the unit tests with a JSON report, then writes dist/design/test-results.json even when a test fails.
// Works in cmd, PowerShell and bash (no shell operators in package.json).
import { spawnSync } from 'node:child_process';

const vitest = spawnSync(
  'npx vitest run --reporter=default --reporter=json --outputFile.json=tmp/vitest.json',
  { shell: true, stdio: 'inherit' },
);
const write = spawnSync(process.execPath, ['scripts/test-results.mjs'], { stdio: 'inherit' });
process.exit(vitest.status || write.status || 0);
