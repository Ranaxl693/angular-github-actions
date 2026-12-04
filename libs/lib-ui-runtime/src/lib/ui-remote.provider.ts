import { DOCUMENT, inject, InjectionToken } from '@angular/core';
import type { Provider, Type } from '@angular/core';
// nx-ignore-next-line -- build-tool package; the runtime edge comes from federation-runtime
import type { NativeFederationResult } from '@angular-architects/native-federation';

type UiComponent = string;
export type UiRemoteLoader = (name: UiComponent) => Promise<Type<unknown>>;

export const UI_REMOTE_LOADER = new InjectionToken<UiRemoteLoader>('UI remote loader');

export function provideUiRemote(federation: NativeFederationResult): Provider {
  return {
    provide: UI_REMOTE_LOADER,
    useFactory: (): UiRemoteLoader => {
      const document = inject(DOCUMENT);
      let remote: Promise<NativeFederationResult> | undefined;
      const components = new Map<UiComponent, Promise<Type<unknown>>>();
      return (name) => {
        const cached = components.get(name);
        if (cached) return cached;
        const initialized = (remote ??= registerUiRemote(federation, document.baseURI).catch(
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

async function registerUiRemote(federation: NativeFederationResult, baseUrl: string) {
  const manifest = new URL('ui-federation.manifest.json', baseUrl);
  const response = await fetch(manifest, { cache: 'no-cache' });
  if (!response.ok) {
    throw new Error(`Failed to load UI federation manifest: ${response.status}`);
  }
  const remotes: Record<string, unknown> = await response.json();
  const entry = remotes['lib-ui'];
  if (typeof entry !== 'string' || !entry) {
    throw new Error('UI federation manifest is missing lib-ui');
  }

  const remoteEntry = new URL(entry, manifest);
  // Discover the current deployment once per page even when Pages caches remoteEntry.json.
  remoteEntry.searchParams.set('v', String(Date.now()));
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
