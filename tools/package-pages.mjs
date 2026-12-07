import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const host = resolve('dist/angular-github-actions/browser');
const manifest = {};
// Pages can't send Cache-Control headers, so version every remoteEntry URL per deployment.
const version = encodeURIComponent(process.env.GITHUB_SHA ?? String(Date.now()));
const uiRemote = `remotes/lib-ui/remoteEntry.json?v=${version}`;
const index = await readFile(`${host}/index.html`, 'utf8');
// Pages serves these real route directories on refresh without requiring hash URLs.
for (const route of ['mfe1', 'mfe2']) {
  await mkdir(`${host}/${route}`, { recursive: true });
  await writeFile(
    `${host}/${route}/index.html`,
    index.replace('<base href="./">', '<base href="../">'),
  );
}
for (const remote of ['mfe1', 'mfe2']) {
  const source = resolve(`dist/apps/${remote}/browser`);
  await readFile(`${source}/remoteEntry.json`);
  await mkdir(`${host}/remotes`, { recursive: true });
  await cp(source, `${host}/remotes/${remote}`, { recursive: true, force: true });
  manifest[remote] = `./remotes/${remote}/remoteEntry.json?v=${version}`;
  await writeUiManifest(`${host}/remotes/${remote}`, `../${uiRemote.replace('remotes/', '')}`);
}
const ui = resolve('dist/apps/lib-ui-remote/browser');
await readFile(`${ui}/remoteEntry.json`);
await cp(ui, `${host}/remotes/lib-ui`, { recursive: true, force: true });
await writeFile(`${host}/federation.manifest.json`, JSON.stringify(manifest, null, 2) + '\n');
await writeUiManifest(host, `./${uiRemote}`);
console.log('Packaged host, mfe1, mfe2 and lib-ui for a relative-path Pages deployment.');

function writeUiManifest(directory, entry) {
  return writeFile(
    `${directory}/ui-federation.manifest.json`,
    JSON.stringify({ 'lib-ui': entry }, null, 2) + '\n',
  );
}
