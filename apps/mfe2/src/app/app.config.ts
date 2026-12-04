import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
// nx-ignore-next-line -- build-tool package; the runtime edge comes from federation-runtime
import type { NativeFederationResult } from '@angular-architects/native-federation';
import { provideUiRemote } from '@workspace/lib-ui-runtime';
import { routes } from './app.routes';

export const appConfig = (federation: NativeFederationResult): ApplicationConfig => ({
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideUiRemote(federation),
  ],
});
