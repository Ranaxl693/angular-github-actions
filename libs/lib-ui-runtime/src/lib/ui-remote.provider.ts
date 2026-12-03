import { DOCUMENT, inject, InjectionToken } from '@angular/core';
import type { Provider, Type } from '@angular/core';
import type { NativeFederationResult } from '@angular-architects/native-federation';

type UiComponent = string;
export type UiRemoteLoader = (name: UiComponent) => Promise<Type<unknown>>;

export const UI_REMOTE_LOADER = new InjectionToken<UiRemoteLoader>('UI remote loader');

export function provideUiRemote(federation: NativeFederationResult, releaseManifest?: string): Provider {
  return {
    provide: UI_REMOTE_LOADER,
    useFactory: (): UiRemoteLoader => {
      const document = inject(DOCUMENT);
      let remote: Promise<NativeFederationResult> | undefined;
      const components = new Map<UiComponent, Promise<Type<unknown>>>();
      return (name) => {
        const cached = components.get(name);
        if (cached) return cached;
        const initialized = (remote ??= registerUiRemote(federation, document.baseURI, releaseManifest).catch(
          (error: unknown) => {
            remote = undefined;
            throw error;
          },
        ));
        const pending = initialized
          .then((runtime) => loadComponent(runtime, name))
          .catch((error: unknown) => {
            components.delete(name);
            throw error;
          });
        components.set(name, pending);
        return pending;
      };
    },
  };
}

async function registerUiRemote(federation: NativeFederationResult, baseUrl: string, releaseManifest?: string) {
  const legacyManifest = new URL('ui-federation.manifest.json', baseUrl);
  let manifest = releaseManifest ? new URL(releaseManifest, baseUrl) : legacyManifest;
  let response = await fetch(manifest, { cache: 'no-cache' });
  // A new shell can run alongside an older UI release during an independent rollout.
  if (releaseManifest && response.status === 404) {
    manifest = legacyManifest;
    response = await fetch(manifest, { cache: 'no-cache' });
  }
  if (!response.ok) {
    throw new Error(`Failed to load UI federation manifest: ${response.status}`);
  }
  const remotes: Record<string, unknown> = await response.json();
  const entry = remotes['lib-ui'];
  if (typeof entry !== 'string' || !entry) {
    throw new Error('UI federation manifest is missing lib-ui');
  }

  const remoteEntry = new URL(entry, manifest);
  // Older hosts and standalone dev servers still publish an unversioned entry.
  if (!remoteEntry.searchParams.has('v')) remoteEntry.searchParams.set('v', String(Date.now()));
  return federation.initRemoteEntry(remoteEntry.href, 'lib-ui');
}

async function loadComponent(federation: NativeFederationResult, name: UiComponent) {
  const remoteModule = await federation.loadRemoteModule<Record<string, Type<unknown>>>(
    'lib-ui',
    `./${name}`,
  );
  const component = remoteModule[name];
  if (typeof component !== 'function') {
    throw new Error(`lib-ui ./${name} did not export ${name}`);
  }
  return component;
}
