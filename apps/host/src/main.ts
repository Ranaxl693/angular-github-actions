import { initFederation } from '@angular-architects/native-federation';

// Keep this file free of Angular and workspace-lib imports: they must resolve through the
// import map that initFederation creates, so they may only be imported from ./bootstrap.
async function federationManifest() {
  const [remotes, uiRemote] = await Promise.all([
    fetchJson('federation.manifest.json', 'default'),
    uiRemoteEntry(),
  ]);
  return { ...remotes, ...uiRemote };
}

/** Registers lib-ui with the other remotes, so its remoteEntry loads in parallel with theirs. */
async function uiRemoteEntry(): Promise<Record<string, string>> {
  try {
    const manifestUrl = new URL('ui-federation.manifest.json', document.baseURI);
    const { 'lib-ui': entry } = await fetchJson(manifestUrl.href, 'no-cache');
    if (!entry) return {};
    // Used as given: freshness comes from the server's Cache-Control or a version in the URL.
    return { 'lib-ui': new URL(entry, manifestUrl).href };
  } catch (error: unknown) {
    // The UI loader registers lib-ui on demand instead; components show their fallbacks meanwhile.
    console.warn('lib-ui early registration skipped', error);
    return {};
  }
}

async function fetchJson(url: string, cache: RequestCache): Promise<Record<string, string>> {
  const response = await fetch(url, { cache });
  if (!response.ok) throw new Error(`Failed to load ${url}: ${response.status}`);
  return (await response.json()) as Record<string, string>;
}

federationManifest()
  .then((manifest) => initFederation(manifest))
  .then((federation) => import('./bootstrap').then(({ bootstrap }) => bootstrap(federation)))
  .catch((error: unknown) => console.error('Federation bootstrap failed', error));
