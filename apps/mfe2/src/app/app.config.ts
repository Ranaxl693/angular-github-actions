import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import type { NativeFederationResult } from '@angular-architects/native-federation';
import { provideUiRemote } from '@workspace/lib-ui-runtime';
import { routes } from './app.routes';

// Set by the Pages build. Local standalone servers use their public manifest.
declare const UI_RELEASE_MANIFEST: string | undefined;

export const appConfig = (federation: NativeFederationResult): ApplicationConfig => ({
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideUiRemote(federation, typeof UI_RELEASE_MANIFEST === 'undefined' ? undefined : UI_RELEASE_MANIFEST),
  ],
});
