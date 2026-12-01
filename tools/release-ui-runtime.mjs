import { cp, mkdir, readFile, rename, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const source = resolve('dist/apps/ui-runtime/browser');
const site = resolve('dist/angular-github-actions/browser');
const destination = resolve(site, 'remotes/ui-runtime');
const previous = destination + '.previous';
const staging = destination + '.staging';
const entry = JSON.parse(await readFile(resolve(source, 'remoteEntry.json'), 'utf8'));
if (!JSON.stringify(entry.shared).includes('@workspace/lib-ui')) throw new Error('UI mapping missing from provider');
await readFile(resolve(site, 'index.html'));
await readFile(resolve(site, 'remotes/mfe1/remoteEntry.json'));
await readFile(resolve(site, 'remotes/mfe2/remoteEntry.json'));
await rm(staging, { recursive: true, force: true });
await mkdir(resolve(site, 'remotes'), { recursive: true });
await cp(source, staging, { recursive: true });
await rm(previous, { recursive: true, force: true });
await rename(destination, previous);
try {
  await rename(staging, destination);
} catch (error) {
  await rename(previous, destination);
  throw error;
}
console.log('UI runtime replaced; host and MFE files untouched. Previous runtime retained for local rollback.');
