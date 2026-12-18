// Vite helper: spread into `define` so <Footer> can show the build version, time and commit.
//   import { buildDefines } from '@blue-design/ui/build-info';  define: { ...buildDefines() }
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

function git(args) {
  try {
    return execSync(`git ${args}`, { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return '';
  }
}

/** `packageJson` is the app's package.json path; CI SHA wins over local git. */
export function buildDefines(packageJson) {
  let version = '';
  try {
    if (packageJson) version = JSON.parse(readFileSync(packageJson, 'utf8')).version;
  } catch {
    // An app without its own package.json just shows no version.
  }
  const commit = (process.env.GITHUB_SHA || git('rev-parse HEAD')).slice(0, 7);
  return {
    __BLUE_DESIGN_VERSION__: JSON.stringify(version ?? ''),
    __BLUE_DESIGN_BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    __BLUE_DESIGN_COMMIT__: JSON.stringify(commit),
  };
}
