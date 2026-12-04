import { inject, type Type } from '@angular/core';
import type { Routes } from '@angular/router';
// nx-ignore-next-line -- build-tool package; the runtime edge comes from federation-runtime
import type { NativeFederationResult } from '@angular-architects/native-federation';
import { UI_REMOTE_LOADER } from '@workspace/lib-ui-runtime';

interface RemoteComponent {
  App: Type<unknown>;
}

export function routes(federation: NativeFederationResult): Routes {
  return ['mfe1', 'mfe2'].map((remote) => ({
    path: remote,
    // The routed app uses the shared adapter and receives the host's page-wide loader.
    resolve: { uiRemoteLoader: () => inject(UI_REMOTE_LOADER) },
    loadComponent: () =>
      federation
        .loadRemoteModule(remote, './Component')
        .then((module) => (module as RemoteComponent).App),
  }));
}
