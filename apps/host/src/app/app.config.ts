import { APP_BASE_HREF } from '@angular/common';
import { ApplicationConfig, DOCUMENT, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import type { NativeFederationResult } from '@angular-architects/native-federation';
import { provideUiFirstPaint, provideUiRemote } from '@workspace/lib-ui-runtime';
import { routes } from './app.routes';
import { provideAuth } from '@workspace/lib-core/auth';
import { provideApiHttp } from '@workspace/lib-core/interceptors';
import { environment } from '../environments/environment';
import { authConfig } from './auth.config';

export const appConfig = (federation: NativeFederationResult): ApplicationConfig => ({
  providers: [
    provideAuth(authConfig(document.baseURI)),
    provideApiHttp({ protectedResources: environment.protectedResources }),
    provideBrowserGlobalErrorListeners(),
    // Resolve a relative <base> once, so the app works under any path prefix (e.g. an ingress path).
    {
      provide: APP_BASE_HREF,
      useFactory: (document: Document) => new URL(document.baseURI).pathname,
      deps: [DOCUMENT],
    },
    provideRouter(routes(federation), withComponentInputBinding()),
    // main.ts already passed lib-ui to initFederation with the other remotes.
    provideUiRemote(federation, { registered: true }),
    // Show the page once the lib-ui components on the first screen are ready.
    provideUiFirstPaint(),
  ],
});
