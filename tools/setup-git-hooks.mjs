// Runs on `npm install`: points git at the repo's .githooks folder.
// Skipped quietly where there is no git repo (e.g. a Docker build context).
import { execFileSync } from 'node:child_process';

try {
  execFileSync('git', ['rev-parse', '--git-dir'], { stdio: 'ignore' });
  execFileSync('git', ['config', 'core.hooksPath', '.githooks'], { stdio: 'ignore' });
} catch {
  // Not a git checkout: nothing to set up.
}
