import { inject } from '@angular/core';
import type { Routes } from '@angular/router';
import type { NativeFederationResult } from '@angular-architects/native-federation';
import { loadUiRemoteComponent, UI_REMOTE_LOADER, type UiRemoteModule } from '@workspace/lib-ui-runtime';

export function routes(federation: NativeFederationResult): Routes {
  return ['mfe1', 'mfe2'].map((remote) => ({
    path: remote,
    // The routed app uses the shared adapter and receives the host's page-wide loader.
    resolve: { uiRemoteLoader: () => inject(UI_REMOTE_LOADER) },
    // Each remote declares the lib-ui components it renders; they load before the route shows.
    loadComponent: loadUiRemoteComponent(() =>
      federation.loadRemoteModule<UiRemoteModule>(remote, './Component'),
    ),
  }));
}
