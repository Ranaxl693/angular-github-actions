import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const directory = 'dist/apps/lib-ui-remote/browser';
const entry = await readFile(join(directory, 'remoteEntry.json'));
const revision = createHash('sha256').update(entry).digest('hex').slice(0, 20);
const manifest = { 'lib-ui': `./remoteEntry.json?v=${revision}` };
await writeFile(join(directory, 'ui-federation.manifest.json'), JSON.stringify(manifest) + '\n');
