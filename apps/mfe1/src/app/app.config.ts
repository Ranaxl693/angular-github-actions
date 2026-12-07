import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import type { NativeFederationResult } from '@angular-architects/native-federation';
import { provideUiPreload, provideUiRemote } from '@workspace/lib-ui-runtime';
import { routes } from './app.routes';
import { uiComponents } from './app';

export const appConfig = (federation: NativeFederationResult): ApplicationConfig => ({
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideUiRemote(federation),
    // Standalone, the app renders these from the first paint.
    provideUiPreload(...uiComponents),
  ],
});
