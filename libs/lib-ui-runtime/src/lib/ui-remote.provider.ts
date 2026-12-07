import {
  afterNextRender, ApplicationRef, DOCUMENT, inject, InjectionToken, provideAppInitializer,
} from '@angular/core';
import type { EnvironmentProviders, Provider, Type } from '@angular/core';
import type { NativeFederationResult } from '@angular-architects/native-federation';

type UiComponent = string;

export interface UiRemoteLoader {
  (name: UiComponent): Promise<Type<unknown>>;
  /** Returns an already-loaded component synchronously, so callers can render it without a fallback frame. */
  peek(name: UiComponent): Type<unknown> | undefined;
}

export interface UiRemoteOptions {
  /**
   * Set when lib-ui was already passed to initFederation (see the host's main.ts), so the
   * remote entry is fetched in parallel with the other remotes instead of on first use.
   * If that early registration failed, the loader still falls back to registering on demand.
   */
  registered?: boolean;
}

/** How long a preload may hold up bootstrap or navigation before the fallback is shown instead. */
export const PRELOAD_TIMEOUT_MS = 1500;

export const UI_REMOTE_LOADER = new InjectionToken<UiRemoteLoader>('UI remote loader');

export function provideUiRemote(
  federation: NativeFederationResult,
  { registered = false }: UiRemoteOptions = {},
): Provider {
  return {
    provide: UI_REMOTE_LOADER,
    useFactory: (): UiRemoteLoader => {
      const document = inject(DOCUMENT);
      let remote: Promise<NativeFederationResult> | undefined;
      const components = new Map<UiComponent, Promise<Type<unknown>>>();
      const resolved = new Map<UiComponent, Type<unknown>>();

      const register = () =>
        (remote ??= registerUiRemote(federation, document.baseURI).catch((error: unknown) => {
          remote = undefined;
          throw error;
        }));

      const fetchComponent = async (name: UiComponent) => {
        if (registered && !remote) {
          try {
            return await loadComponent(federation, name);
          } catch {
            // Early registration was skipped or is stale: register on demand below.
          }
        }
        return loadComponent(await register(), name);
      };

      const load = (name: UiComponent) => {
        const cached = components.get(name);
        if (cached) return cached;
        const pending = fetchComponent(name).then(
          (component) => {
            resolved.set(name, component);
            return component;
          },
          (error: unknown) => {
            components.delete(name);
            throw error;
          },
        );
        components.set(name, pending);
        return pending;
      };
      return Object.assign(load, { peek: (name: UiComponent) => resolved.get(name) });
    },
  };
}

/**
 * Keeps the page hidden until the first screen is stable: every <app-runtime-ui> on it has
 * loaded its lib-ui component (each one holds a PendingTasks task while loading). No list of
 * components to maintain; a slow or missing lib-ui only delays the first paint by the timeout.
 */
export function provideUiFirstPaint(): EnvironmentProviders {
  return provideAppInitializer(() => {
    const root = inject(DOCUMENT).documentElement;
    const appRef = inject(ApplicationRef);
    root.style.visibility = 'hidden';
    // Wait from the first render on: before it no <app-runtime-ui> exists to hold the app open.
    const firstScreenReady = new Promise<void>((resolve) =>
      afterNextRender(() => void appRef.whenStable().then(resolve)),
    );
    void withTimeout(firstScreenReady).then(() => root.style.removeProperty('visibility'));
  });
}

/**
 * What a routed remote exposes: its root component, plus the lib-ui components it renders.
 * The remote owns that list, so the host needs no change when a remote starts using a new one.
 */
export interface UiRemoteModule {
  App: Type<unknown>;
  uiComponents?: readonly UiComponent[];
}

/**
 * Route `loadComponent` for a remote: loads its module, then the lib-ui components it declares,
 * so the route activates with them ready and never paints their fallbacks.
 */
export function loadUiRemoteComponent(
  loadModule: () => Promise<UiRemoteModule>,
): () => Promise<Type<unknown>> {
  return async () => {
    // The router runs loadComponent in the route's injection context; inject before any await.
    const loader = inject(UI_REMOTE_LOADER);
    const { App, uiComponents = [] } = await loadModule();
    await preload(loader, uiComponents);
    return App;
  };
}

function preload(loader: UiRemoteLoader, names: readonly UiComponent[]): Promise<void> {
  return withTimeout(Promise.allSettled(names.map((name) => loader(name))));
}

/** Resolves when `work` settles or after PRELOAD_TIMEOUT_MS, whichever comes first. */
export function withTimeout(work: Promise<unknown>): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<void>((resolve) => (timer = setTimeout(resolve, PRELOAD_TIMEOUT_MS)));
  const settled = work.then(() => undefined, () => undefined);
  return Promise.race([settled, timeout]).finally(() => clearTimeout(timer));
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

  // Used as given: freshness comes from the server's Cache-Control or a version in the URL.
  return federation.initRemoteEntry(new URL(entry, manifest).href, 'lib-ui');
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
