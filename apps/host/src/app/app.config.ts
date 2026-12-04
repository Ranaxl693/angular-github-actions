import { APP_BASE_HREF } from '@angular/common';
import { ApplicationConfig, DOCUMENT, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
// nx-ignore-next-line -- build-tool package; the runtime edge comes from federation-runtime
import type { NativeFederationResult } from '@angular-architects/native-federation';
import { provideUiRemote } from '@workspace/lib-ui-runtime';
import { routes } from './app.routes';

export const appConfig = (federation: NativeFederationResult): ApplicationConfig => ({
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Resolve a relative <base> once, including the parent base used by Pages route entries.
    {
      provide: APP_BASE_HREF,
      useFactory: (document: Document) => new URL(document.baseURI).pathname,
      deps: [DOCUMENT],
    },
    provideRouter(routes(federation), withComponentInputBinding()),
    provideUiRemote(federation),
  ],
});
