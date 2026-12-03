import { initFederation, type NativeFederationResult } from '@angular-architects/native-federation';

export interface AppFederation {
  runtime: NativeFederationResult;
  loadApp: (name: string) => Promise<unknown>;
}

export async function initializeApps(): Promise<AppFederation> {
  const manifestUrl = new URL('federation.manifest.json', document.baseURI);
  const response = await fetch(manifestUrl, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Failed to load app manifest: ${response.status}`);

  const manifest: Record<string, string> = await response.json();
  const basePath = new URL('.', manifestUrl).pathname;
  const active = location.pathname.startsWith(basePath)
    ? location.pathname.slice(basePath.length).split(/[;/]/)[0]
    : '';
  const entries = new Map(Object.entries(manifest));
  const activeEntry = entries.get(active);
  const runtime = await initFederation(
    activeEntry ? { [active]: new URL(activeEntry, manifestUrl).href } : {},
  );

  return {
    runtime,
    async loadApp(name) {
      const entry = entries.get(name);
      if (!entry) throw new Error(`App manifest is missing ${name}`);
      if (name !== active) await runtime.initRemoteEntry(new URL(entry, manifestUrl).href, name);
      return runtime.loadRemoteModule(name, './Component');
    },
  };
}
