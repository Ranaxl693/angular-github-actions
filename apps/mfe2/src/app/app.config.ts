import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import type { NativeFederationResult } from '@angular-architects/native-federation';
import { provideUiFirstPaint, provideUiRemote } from '@workspace/lib-ui-runtime';
import { routes } from './app.routes';

export const appConfig = (federation: NativeFederationResult): ApplicationConfig => ({
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideUiRemote(federation),
    // Standalone, show the page once its lib-ui components are ready.
    provideUiFirstPaint(),
  ],
});
